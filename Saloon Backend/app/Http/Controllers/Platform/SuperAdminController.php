<?php

namespace App\Http\Controllers\Platform;

use App\Http\ReadCache;
use App\Http\Controllers\Controller;
use App\Http\Requests\Platform\ChangeSubscriptionRequest;
use App\Http\Requests\Platform\StoreSalonRequest;
use App\Models\Branch;
use App\Models\Package;
use App\Models\Salon;
use App\Services\CurrencyCatalog;
use App\Models\Subscription;
use App\Models\User;
use Illuminate\Database\Query\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/** Handles platform onboarding, salon lists, and subscriptions. */
class SuperAdminController extends Controller
{

    private const STATUSES = ['active', 'expiring_soon', 'expired', 'scheduled', 'unassigned'];

    // Platform dashboard and registered salon views.
    public function dashboard(Request $request): JsonResponse
    {
        abort_unless($request->user()->role === 'super_admin', 403);

        return ReadCache::remember($request, function () use ($request): JsonResponse {
            $input = $request->validate($this->listRules() + [
                'package_id' => ['nullable', 'integer', 'min:1'],
                'expires_within' => ['nullable', 'in:7,14,30'],
            ]);
            $query = $this->salonRows();
            $metrics = (clone $query)->select('subscription_status')->selectRaw('COUNT(*) AS total')
                ->groupBy('subscription_status')->pluck('total', 'subscription_status');
            $counts = [];
            foreach (self::STATUSES as $status) {
                $counts[$status] = (int) ($metrics[$status] ?? 0);
            }
            $upcoming = $this->searchSalons($query->where('subscription_status', 'expiring_soon'), $input['search'] ?? null);
            if (isset($input['package_id'])) {
                $upcoming->where('package_id', $input['package_id']);
            }
            if (isset($input['expires_within'])) {
                $upcoming->where('ends_before', '<=', today()->addDays((int) $input['expires_within'])->toDateString());
            }
            $upcoming = $upcoming->orderBy('ends_before')->orderBy('salon_id')->paginate($input['per_page'] ?? 10)->withQueryString();

            return response()->json(['data' => [
                'registered_salons' => array_sum($counts),
                'active_subscriptions' => $counts['active'],
                'expiring_soon' => $counts['expiring_soon'],
                'expired' => $counts['expired'],
                'scheduled' => $counts['scheduled'],
                'unassigned' => $counts['unassigned'],
                'upcoming_expirations' => $upcoming,
            ]]);
        });
    }

    public function registeredSalons(Request $request): JsonResponse
    {
        abort_unless($request->user()->role === 'super_admin', 403);

        return ReadCache::remember($request, function () use ($request): JsonResponse {
            $input = $request->validate($this->listRules() + [
                'status' => ['nullable', 'in:'.implode(',', self::STATUSES)],
                'package_id' => ['nullable', 'integer', 'exists:packages,id'],
            ]);
            $query = $this->searchSalons($this->salonRows(), $input['search'] ?? null);
            if (isset($input['status'])) {
                $query->where('subscription_status', $input['status']);
            }
            if (isset($input['package_id'])) {
                $query->where('package_id', $input['package_id']);
            }

            return response()->json(['data' => $query->orderByDesc('registered_at')->orderByDesc('salon_id')
                ->paginate($input['per_page'] ?? 10)->withQueryString()]);
        });
    }

    public function salonDetails(Request $request, Salon $salon): JsonResponse
    {
        abort_unless($request->user()->role === 'super_admin', 403);

        return ReadCache::remember($request, function () use ($salon): JsonResponse {
            $row = $this->salonRows()->where('salon_id', $salon->id)->first();

            return response()->json(['data' => [
                'salon' => $row,
                'salon_brand' => $salon->only([
                    'name', 'phone', 'address', 'city', 'country', 'logo_path', 'brand_theme', 'brand_palette',
                ]),
                'today' => today()->toDateString(),
                'branches' => Branch::where('salon_id', $salon->id)->orderBy('id')->get(['id', 'name']),
                'subscription_history' => $this->packageHistory($salon),
            ]]);
        });
    }

    public function updateSalon(Request $request, Salon $salon): JsonResponse
    {
        abort_unless($request->user()->role === 'super_admin', 403);

        $request->merge(['owner_email' => is_string($request->input('owner_email'))
            ? strtolower(trim($request->input('owner_email'))) : $request->input('owner_email')]);

        Salon::resolveConnection()->transaction(function () use ($request, $salon): void {
            $record = Salon::query()->lockForUpdate()->findOrFail($salon->id);
            $owner = User::where('salon_id', $record->id)->where('role', 'salon_admin')
                ->oldest('id')->lockForUpdate()->first();
            abort_unless($owner, 409, 'This salon has no owner account to update.');

            $fields = (new StoreSalonRequest)->rules();
            $paletteRules = array_filter($fields, fn ($key) => $key === 'brand_palette'
                || str_starts_with($key, 'brand_palette.'), ARRAY_FILTER_USE_KEY);
            $input = $request->validate([
                'salon_name' => $fields['salon_name'],
                'owner_name' => $fields['owner_name'],
                'owner_phone' => $fields['owner_phone'],
                'owner_email' => ['required', 'string', 'email', 'max:255', Rule::unique('users', 'email')->ignore($owner)],
                'brand_theme' => $fields['brand_theme'],
                ...$paletteRules,
            ]);
            $updates = ['name' => $input['salon_name']];
            if (array_key_exists('brand_theme', $input)) {
                $updates['brand_theme'] = $input['brand_theme'];
            }
            if (array_key_exists('brand_palette', $input)) {
                $updates['brand_palette'] = $input['brand_palette'];
            }
            $record->forceFill($updates)->save();
            $owner->forceFill([
                'name' => $input['owner_name'],
                'phone' => $input['owner_phone'],
                'email' => $input['owner_email'],
            ])->save();
        });

        return response()->json(['data' => $this->salonRows()->where('salon_id', $salon->id)->first()]);
    }

    public function changeOwnerPassword(Request $request, Salon $salon): JsonResponse
    {
        abort_unless($request->user()->role === 'super_admin', 403);

        $passwordRules = (new StoreSalonRequest)->rules()['initial_password'];
        $input = $request->validate(['password' => [...$passwordRules, 'confirmed']]);

        Salon::resolveConnection()->transaction(function () use ($salon, $input): void {
            Salon::query()->lockForUpdate()->findOrFail($salon->id);
            $owner = User::where('salon_id', $salon->id)->where('role', 'salon_admin')
                ->oldest('id')->lockForUpdate()->first();
            abort_unless($owner, 409, 'This salon has no owner account to update.');

            $owner->forceFill(['password' => $input['password'], 'remember_token' => null])->save();
        });

        return response()->json(['data' => null, 'message' => 'Salon owner password updated.']);
    }

    // Searchable salon and subscription projection.
    private function salonRows(): Builder
    {
        $today = today();
        $date = $today->toDateString();
        $soon = $today->copy()->addDays(30)->toDateString();
        $subscription = Subscription::query()->toBase()->select('id')->whereColumn('salon_id', 'salons.id')
            ->whereNull('superseded_at')
            ->orderByRaw('CASE WHEN starts_on <= ? THEN 0 ELSE 1 END', [$date])
            ->orderByRaw('CASE WHEN starts_on <= ? THEN starts_on END DESC', [$date])
            ->orderBy('starts_on')->orderByDesc('id')->limit(1);
        $owner = User::query()->toBase()->select('id')->whereColumn('salon_id', 'salons.id')
            ->where('role', 'salon_admin')->oldest('id')->limit(1);
        $records = Salon::query()->toBase()
            ->leftJoin('subscriptions as term', fn ($join) => $join->where('term.id', '=', $subscription))
            ->leftJoin('packages', 'packages.id', '=', 'term.package_id')
            ->leftJoin('users as owner', fn ($join) => $join->where('owner.id', '=', $owner))
            ->select([
                'salons.id as salon_id', 'salons.name as salon_name', 'salons.currency', 'salons.created_at as registered_at',
                'owner.id as owner_id', 'owner.name as owner_name', 'owner.phone as owner_phone', 'owner.email as owner_email',
                'term.id as subscription_id', 'term.package_id', 'packages.name as package_name', 'term.starts_on', 'term.ends_before',
            ])->selectRaw(
                "CASE WHEN term.id IS NULL THEN 'unassigned' WHEN term.starts_on > ? THEN 'scheduled'
                WHEN term.ends_before <= ? THEN 'expired' WHEN term.ends_before <= ? THEN 'expiring_soon'
                ELSE 'active' END AS subscription_status",
                [$date, $date, $soon],
            );

        return Salon::query()->toBase()->fromSub($records, 'salon_records');
    }

    private function searchSalons(Builder $query, ?string $search): Builder
    {
        if ($search === null) {
            return $query;
        }
        $pattern = '%'.strtr(mb_strtolower($search), ['!' => '!!', '%' => '!%', '_' => '!_']).'%';

        return $query->where(fn ($rows) => $rows->whereRaw("LOWER(salon_name) LIKE ? ESCAPE '!'", [$pattern])
            ->orWhereRaw("LOWER(owner_name) LIKE ? ESCAPE '!'", [$pattern])
            ->orWhereRaw("owner_phone LIKE ? ESCAPE '!'", [$pattern]));
    }

    private function listRules(): array
    {
        return [
            'search' => ['nullable', 'string', 'max:120'],
            'page' => ['sometimes', 'integer', 'min:1'],
            'per_page' => ['sometimes', 'integer', 'between:1,100'],
        ];
    }

    // Salon onboarding form and provisioning.
    public function form(Request $request): JsonResponse
    {
        abort_unless($request->user()->role === 'super_admin', 403);

        return ReadCache::remember($request, function (): JsonResponse {
            return response()->json(['data' => [
                'currencies' => CurrencyCatalog::codes(),
                'packages' => Package::query()
                    ->where('term_months', '>', 0)->orderBy('id')->get(['id', 'name', 'term_months']),
            ]]);
        }, ReadCache::STABLE_DATA_TTL);
    }

    /** Create the salon, branch, owner account, and subscription in one transaction. */
    public function store(StoreSalonRequest $request): JsonResponse
    {
        $input = $request->validated();

        $data = Salon::resolveConnection()->transaction(function () use ($input, $request): array {
            $package = Package::query()->lockForUpdate()->find($input['package_id']);
            if (! $package || $package->term_months < 1) {
                throw ValidationException::withMessages(['package_id' => 'Select a package with a configured term.']);
            }

            $now = now();
            $salon = Salon::create([
                'name' => $input['salon_name'], 'currency' => $input['currency'],
                'brand_color' => $input['brand_color'] ?? Salon::DEFAULT_BRAND_COLOR,
                'brand_theme' => $input['brand_theme'] ?? Salon::DEFAULT_BRAND_THEME,
                'brand_palette' => $input['brand_palette'] ?? null,
            ]);
            $branch = Branch::create([
                'salon_id' => $salon->id, 'name' => 'Main Branch',
            ]);

            $owner = new User;
            $owner->forceFill([
                'name' => $input['owner_name'], 'email' => $input['owner_email'],
                'phone' => $input['owner_phone'], 'password' => $input['initial_password'],
                'role' => 'salon_admin', 'salon_id' => $salon->id, 'branch_id' => $branch->id,
            ])->save();

            $startsOn = $now->toDateString();
            $endsBefore = $now->copy()->addMonthsNoOverflow((int) $package->term_months)->toDateString();
            $subscription = Subscription::create([
                'salon_id' => $salon->id, 'package_id' => $package->id,
                'created_by_user_id' => $request->user()->id,
                'starts_on' => $startsOn, 'ends_before' => $endsBefore,
            ]);

            return [
                'salon_id' => $salon->id, 'branch_id' => $branch->id,
                'user_id' => $owner->id, 'username' => $owner->username,
                'subscription_id' => $subscription->id,
                'package_id' => $package->id, 'starts_on' => $startsOn, 'ends_before' => $endsBefore,
            ];
        });

        return response()->json(['data' => $data], 201);
    }

    // Subscription renewal and package changes.
    public function subscriptionForm(Request $request, Salon $salon): JsonResponse
    {
        abort_unless($request->user()->role === 'super_admin', 403);

        return ReadCache::remember($request, function () use ($salon): JsonResponse {
            $today = today()->toDateString();

            $current = $this->subscriptionHistory($salon)->where('starts_on', '<=', $today)->first();

            return response()->json(['data' => [
                'salon' => $salon->only(['id', 'name', 'currency', 'phone', 'address', 'city', 'country', 'logo_path']),
                'today' => $today,
                'current_or_latest_subscription' => $current,
                'subscription_history' => $this->packageHistory($salon),
                'scheduled_subscription' => $this->subscriptionHistory($salon)
                    ->where('starts_on', '>', $today)
                    ->first(),
                'packages' => Package::query()->where('term_months', '>', 0)->orderBy('id')
                    ->get(['id', 'name', 'term_months']),
            ]]);
        });
    }

    public function renew(ChangeSubscriptionRequest $request, Salon $salon): JsonResponse
    {
        $input = $request->validated();
        $subscription = Subscription::resolveConnection()->transaction(function () use ($request, $salon, $input): Subscription {
            Salon::query()->lockForUpdate()->findOrFail($salon->id);
            $today = today()->toDateString();
            $latest = $this->subscriptionHistory($salon)->first();

            if ($latest && $latest->starts_on > $today) {
                throw ValidationException::withMessages([
                    'starts_on' => 'A subscription is already scheduled.',
                ]);
            }

            $startDate = $input['starts_on'];
            $starts = Carbon::parse($startDate);
            if ($input['action'] === 'renew') {
                if (! $latest) {
                    throw ValidationException::withMessages(['action' => 'Choose a package before renewing this salon.']);
                }
                if ($startDate < $latest->ends_before) {
                    throw ValidationException::withMessages(['starts_on' => 'A renewal must start after the current term expires.']);
                }
                $packageId = $latest->package_id;
            } else {
                $packageId = $input['package_id'];
                if ($latest && (int) $latest->package_id === (int) $packageId) {
                    throw ValidationException::withMessages(['package_id' => 'Choose a different package.']);
                }
            }

            $package = Package::query()->lockForUpdate()->find($packageId);
            if (! $package || $package->term_months < 1) {
                throw ValidationException::withMessages(['package_id' => 'Select a package with a configured term.']);
            }

            if ($latest && $latest->ends_before > $startDate) {
                if ($latest->starts_on === $startDate) {
                    $latest->forceFill(['superseded_at' => now()])->save();
                } else {
                    $latest->update(['ends_before' => $startDate]);
                }
            }

            return Subscription::create([
                'salon_id' => $salon->id,
                'package_id' => $package->id,
                'created_by_user_id' => $request->user()->id,
                'starts_on' => $startDate,
                'ends_before' => $starts->copy()->addMonthsNoOverflow((int) $package->term_months)->toDateString(),
                'renewal_note' => $input['renewal_note'] ?? null,
            ]);
        });

        return response()->json(['data' => $subscription->only([
            'id', 'salon_id', 'package_id', 'starts_on', 'ends_before', 'renewal_note', 'charged_amount',
        ]) + ['subscription_history' => $this->packageHistory($salon)]], 201);
    }

    private function packageHistory(Salon $salon): \Illuminate\Support\Collection
    {
        return Subscription::query()->where('subscriptions.salon_id', $salon->id)
            ->join('packages', 'packages.id', '=', 'subscriptions.package_id')
            ->orderByDesc('subscriptions.starts_on')->orderByDesc('subscriptions.id')
            ->get(['subscriptions.id', 'subscriptions.package_id', 'packages.name as package_name',
                'subscriptions.starts_on', 'subscriptions.ends_before', 'subscriptions.superseded_at',
                'subscriptions.renewal_note', 'subscriptions.charged_amount']);
    }

    private function subscriptionHistory(Salon $salon): \Illuminate\Database\Eloquent\Builder
    {
        return Subscription::query()->where('salon_id', $salon->id)->whereNull('superseded_at')
            ->orderByDesc('starts_on')->orderByDesc('id');
    }
}
