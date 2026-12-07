<?php

namespace App\Http\Controllers;

use App\Http\ReadCache;
use App\Models\Appointment;
use App\Models\Branch;
use App\Models\Chair;
use App\Models\Closure;
use App\Models\OpeningHour;
use App\Models\Salon;
use App\Models\User;
use App\Models\Visit;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Throwable;

/** Manages the salon profile, chairs, opening hours, and closures. */
class SalonSettingsController extends Controller
{
    // Salon profile and logo.
    public function profile(Request $request): JsonResponse
    {
        $salon = $this->salon($request);

        return ReadCache::remember($request, fn (): JsonResponse => response()->json([
            'data' => $this->profileData($request, $salon),
        ]), 60);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        $salon = $this->salon($request);
        $input = $request->validate([
            'name' => ['prohibited'],
            'phone' => ['prohibited'],
            'address' => ['required', 'string', 'max:500'],
            'timezone' => ['required', 'timezone:all'],
            'city' => ['sometimes', 'nullable', 'string', 'max:120'],
            'country' => ['sometimes', 'nullable', 'string', 'max:120'],
            'logo' => ['sometimes', 'required', 'image', 'mimes:jpeg,png,webp', 'max:2048'],
        ]);
        $logo = $input['logo'] ?? null;
        unset($input['logo']);
        if ($logo) {
            $this->saveProfileLogo($salon, $logo, $input);
        } else {
            $salon->forceFill($input)->save();
        }
        $salon->refresh();

        return response()->json(['data' => $this->profileData($request, $salon)]);
    }

    public function uploadLogo(Request $request): JsonResponse
    {
        $salon = $this->salon($request);
        $request->validate(['logo' => ['required', 'image', 'mimes:jpeg,png,webp', 'max:2048']]);
        $path = $this->saveProfileLogo($salon, $request->file('logo'));

        return response()->json([
            'data' => [
                'logo_path' => $path,
                'logo_url' => Storage::disk('public')->url($path),
            ],
        ]);
    }

    public function updateTheme(Request $request): JsonResponse
    {
        $salon = $this->salon($request);
        $paletteFields = Salon::BRAND_PALETTE_FIELDS;
        $rules = [
            'brand_theme' => ['required', Rule::in(Salon::BRAND_THEMES)],
            'brand_palette' => ['present', 'nullable', 'array:'.implode(',', $paletteFields)],
        ];
        foreach ($paletteFields as $field) {
            $rules["brand_palette.{$field}"] = ['required_with:brand_palette', 'string', 'regex:/^#[0-9A-Fa-f]{6}$/'];
        }

        $input = $request->validate($rules);
        $salon->forceFill([
            'brand_theme' => $input['brand_theme'],
            'brand_palette' => $input['brand_palette'],
        ])->save();

        return response()->json(['data' => [
            'brand_theme' => $salon->brand_theme,
            'brand_palette' => $salon->brand_palette,
        ]]);
    }

    private function profileData(Request $request, Salon $salon): array
    {
        $owner = User::where('salon_id', $salon->id)
            ->where('role', 'salon_admin')->oldest('id')->first(['phone', 'email']);
        $data = $salon->only(['name', 'address', 'timezone', 'city', 'country', 'logo_path']);
        $data['phone'] = $owner?->phone;
        $data['email'] = $owner?->email;
        $data['today'] = today($salon->timezone ?? config('app.timezone'))->toDateString();
        if ($request->boolean('include_timezones')) {
            $data['timezones'] = \DateTimeZone::listIdentifiers();
        }

        return $data;
    }

    private function saveProfileLogo(Salon $salon, UploadedFile $logo, array $fields = []): string
    {
        $path = $logo->store('salon-logos/'.$salon->id, 'public');
        abort_if($path === false, 500, 'The logo could not be stored.');

        try {
            $previous = Salon::resolveConnection()->transaction(function () use ($salon, $path, $fields) {
                $locked = Salon::query()->lockForUpdate()->findOrFail($salon->id);
                $previous = $locked->logo_path;
                $locked->forceFill($fields + ['logo_path' => $path])->save();

                return $previous;
            });
        } catch (Throwable $failure) {
            Storage::disk('public')->delete($path);
            throw $failure;
        }

        if ($previous && $previous !== $path) {
            Storage::disk('public')->delete($previous);
        }

        return $path;
    }

    // Branch chair management.
    public function chair(Request $request, int $chair): JsonResponse
    {
        $user = $this->admin($request);

        return response()->json([
            'data' => $this->findChair($user, $chair),
        ]);
    }

    public function saveChair(Request $request, ?int $chair = null): JsonResponse
    {
        $user = $this->admin($request);
        abort_if($user->branch_id === null, 403);
        $record = $chair === null ? new Chair : $this->findChair($user, $chair);
        $unique = Rule::unique('chairs', 'name')->where('branch_id', $user->branch_id);
        if ($record->exists) {
            $unique->ignore($record);
        }
        $duplicateMessage = "A chair with this name already exists in this branch.";
        $input = $request->validate([
            'name' => ['required', 'string', 'max:120', $unique],
            'description' => ['sometimes', 'nullable', 'string', 'max:500'],
            'active' => ['sometimes', 'boolean', 'accepted'],
        ], ['name.unique' => $duplicateMessage]);
        try {
            $record->forceFill($input + ['salon_id' => $user->salon_id, 'branch_id' => $user->branch_id])->save();
        } catch (UniqueConstraintViolationException) {
            throw ValidationException::withMessages(['name' => $duplicateMessage]);
        }

        return response()->json([
            'data' => $record->refresh(),
        ], $chair === null ? 201 : 200);
    }

    // Opening hours and booking safeguards.
    public function openingHours(Request $request): JsonResponse
    {
        $user = $this->admin($request);

        return ReadCache::remember($request, function () use ($user): JsonResponse {
            return response()->json([
                'data' => OpeningHour::where('salon_id', $user->salon_id)
                    ->orderBy('weekday')
                    ->get(),
            ]);
        }, ReadCache::STABLE_DATA_TTL);
    }

    public function deactivateChair(Request $request, int $chair): JsonResponse
    {
        $user = $this->admin($request);
        $record = Chair::resolveConnection()->transaction(function () use ($user, $chair): Chair {
            Salon::query()->lockForUpdate()->findOrFail($user->salon_id);
            $record = $this->findChair($user, $chair);
            abort_if(Visit::where('chair_id', $chair)->where('status', 'in_service')->exists(), 409,
                'Close the active visit before deactivating this chair.');
            $record->forceFill(['active' => false])->save();

            return $record;
        });

        return response()->json([
            'data' => $record,
        ]);
    }

    public function saveOpeningHours(Request $request): JsonResponse
    {
        $user = $this->admin($request);
        $input = $request->validate([
            'days' => ['required', 'array', 'list', 'size:7'],
            'days.*' => ['required', 'array:weekday,is_closed,opens_at,closes_at'],
            'days.*.weekday' => ['required', 'integer', 'between:1,7', 'distinct'],
            'days.*.is_closed' => ['required', 'boolean'],
            'days.*.opens_at' => ['nullable', 'date_format:H:i'],
            'days.*.closes_at' => ['nullable', 'date_format:H:i'],
        ]);
        $rows = [];
        foreach ($input['days'] as $index => $day) {
            $closed = (bool) $day['is_closed'];
            $opens = $day['opens_at'] ?? null;
            $closes = $day['closes_at'] ?? null;
            if (! $closed && ($opens === null || $closes === null || $closes <= $opens)) {
                throw ValidationException::withMessages(["days.$index.closes_at" => 'Enter opening and closing times with closing after opening.']);
            }
            $rows[] = [
                'salon_id' => $user->salon_id, 'weekday' => $day['weekday'], 'is_closed' => $closed,
                'opens_at' => $closed ? null : $opens, 'closes_at' => $closed ? null : $closes,
            ];
        }
        OpeningHour::resolveConnection()->transaction(function () use ($user, $rows): void {
            $salon = Salon::query()->lockForUpdate()->findOrFail($user->salon_id);
            $byWeekday = collect($rows)->keyBy('weekday');
            foreach ($this->futureBookings($salon)->cursor() as $booking) {
                $start = Carbon::parse($booking->starts_at);
                $day = $byWeekday[$start->isoWeekday()];
                if ($day['is_closed'] || $start->format('H:i') < $day['opens_at'] || substr($booking->ends_at, 11, 5) > $day['closes_at']) {
                    throw ValidationException::withMessages(['days' => 'Resolve future appointments outside the proposed opening hours first.']);
                }
            }
            OpeningHour::upsert($rows, ['salon_id', 'weekday'], ['is_closed', 'opens_at', 'closes_at']);
        });

        return $this->openingHours($request);
    }

    // Dated and recurring closures.
    public function showClosure(Request $request, int $closure): JsonResponse
    {
        $user = $this->admin($request);

        return ReadCache::remember($request, function () use ($user, $closure): JsonResponse {
            return response()->json([
                'data' => Closure::where('salon_id', $user->salon_id)->findOrFail($closure),
            ]);
        }, 60);
    }

    public function saveClosure(Request $request, ?int $closure = null): JsonResponse
    {
        $salon = $this->salon($request);
        $today = today($salon->timezone ?? config('app.timezone'))->toDateString();
        $input = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'closure_date' => ['required', 'date_format:Y-m-d', 'after_or_equal:'.$today],
            'is_all_day' => ['required', 'boolean'],
            'starts_at' => ['required_if:is_all_day,false,0', 'nullable', 'date_format:H:i'],
            'ends_at' => ['required_if:is_all_day,false,0', 'nullable', 'date_format:H:i'],
            'repeats_yearly' => ['required', 'boolean'],
        ], ['closure_date.after_or_equal' => 'Choose today or a future date for the closure.']);
        if ($input['is_all_day']) {
            $input['starts_at'] = $input['ends_at'] = null;
        } elseif (! isset($input['starts_at'], $input['ends_at']) || $input['ends_at'] <= $input['starts_at']) {
            throw ValidationException::withMessages(['ends_at' => 'Enter an end time after the start time.']);
        }

        $record = Closure::resolveConnection()->transaction(function () use ($salon, $closure, $input, $today): Closure {
            Salon::query()->lockForUpdate()->findOrFail($salon->id);
            $scope = Closure::where('salon_id', $salon->id);
            $record = $closure === null ? new Closure : (clone $scope)->findOrFail($closure);
            if ($record->exists && ! $record->repeats_yearly && $record->closure_date < $today) {
                throw ValidationException::withMessages(['closure_date' => 'Past one-time closures cannot be edited.']);
            }

            foreach ($scope->get() as $existing) {
                if ($existing->id === $record->id || ! $this->closureDatesOverlap($existing, $input)) {
                    continue;
                }
                if ($existing->is_all_day || $input['is_all_day']
                    || ($input['starts_at'] < substr($existing->ends_at, 0, 5)
                        && $input['ends_at'] > substr($existing->starts_at, 0, 5))) {
                    throw ValidationException::withMessages(['closure_date' => 'This closure overlaps an existing closure.']);
                }
            }
            $bookings = $this->futureBookings($salon)
                ->whereDate('starts_at', '>=', $input['closure_date']);
            if ($input['repeats_yearly']) {
                $bookings->whereMonth('starts_at', substr($input['closure_date'], 5, 2))
                    ->whereDay('starts_at', substr($input['closure_date'], 8, 2));
            } else {
                $bookings->whereDate('starts_at', $input['closure_date']);
            }
            if (! $input['is_all_day']) {
                $bookings->whereTime('starts_at', '<', $input['ends_at'].':00')->whereTime('ends_at', '>', $input['starts_at'].':00');
            }
            abort_if($bookings->exists(), 409, 'Resolve affected appointments before saving this closure.');
            $record->fill($input + ['salon_id' => $salon->id])->save();

            return $record->refresh();
        });

        return response()->json([
            'data' => $record,
        ], $closure === null ? 201 : 200);
    }

    public function removeClosure(Request $request, int $closure): JsonResponse
    {
        $salon = $this->salon($request);
        Closure::resolveConnection()->transaction(function () use ($salon, $closure): void {
            Salon::query()->lockForUpdate()->findOrFail($salon->id);
            $record = Closure::where('salon_id', $salon->id)->findOrFail($closure);
            abort_if($record->closure_date <= today($salon->timezone ?? config('app.timezone'))->toDateString(),
                409, 'Only future closures can be removed.');
            $record->delete();
        });

        return response()->json([
            'data' => null,
        ]);
    }

    /** Find bookings that proposed changes to hours or closures could affect. */
    private function futureBookings(Salon $salon): Builder
    {
        return Appointment::whereIn('branch_id', Branch::where('salon_id', $salon->id)->select('id'))
            ->whereIn('status', ['confirmed', 'checked_in'])
            ->where('ends_at', '>', now($salon->timezone ?? config('app.timezone'))->toDateTimeString());
    }

    // Access checks and shared settings helpers.
    private function admin(Request $request): User
    {
        $user = $request->user();
        abort_unless($user->role === 'salon_admin' && $user->salon_id !== null, 403);

        return $user;
    }

    private function salon(Request $request): Salon
    {
        return Salon::findOrFail($this->admin($request)->salon_id);
    }

    private function findChair(User $user, int $chair): Chair
    {
        return Chair::where('salon_id', $user->salon_id)
            ->where('branch_id', $user->branch_id)
            ->findOrFail($chair);
    }

    private function closureDatesOverlap(Closure $existing, array $input): bool
    {
        $date = $input['closure_date'];
        if ($existing->closure_date === $date) {
            return true;
        }
        if (substr($existing->closure_date, 5) !== substr($date, 5)) {
            return false;
        }

        return ($existing->repeats_yearly && $input['repeats_yearly'])
            || ($existing->repeats_yearly && $existing->closure_date < $date)
            || ($input['repeats_yearly'] && $date < $existing->closure_date);
    }
}
