<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Salon;
use App\Models\Service;
use App\Models\ServiceCategory;
use App\Models\StockBalance;
use App\Models\StockMovement;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/** Manages catalog forms and audited stock transactions. */
class ServicesInventoryController extends Controller
{
    private const MONEY = ['required', 'regex:/^\d{1,8}(\.\d{1,2})?$/'];

    private const DEFAULT_SERVICE_DURATION_MINUTES = 30;

    private const QUANTITY = ['required', 'numeric', 'regex:/^\d{1,5}(\.\d{1,3})?$/', 'gt:0'];

    // Service forms and availability.
    public function serviceForm(Request $request, ?int $service = null): JsonResponse
    {
        $user = $this->admin($request);
        $salon = Salon::findOrFail($user->salon_id);
        $record = $service === null ? null : Service::where('salon_id', $user->salon_id)->findOrFail($service);

        return response()->json([
            'data' => [
                'service' => $record?->load('inventory'),
                'categories' => Service::categoryNames($user->salon_id),
                'inventory_options' => Product::query()
                    ->leftJoin('stock_balances', fn ($join) => $join->on('stock_balances.product_id', '=', 'products.id')
                        ->where('stock_balances.branch_id', $user->branch_id))
                    ->where('products.salon_id', $user->salon_id)
                    ->orderBy('products.name')->orderBy('products.id')
                    ->get(['products.id', 'products.name', 'products.sku', 'products.unit',
                        'stock_balances.on_hand_quantity', 'stock_balances.weighted_avg_unit_cost']),
                'currency' => $salon->currency,
                'today' => today($salon->timezone ?? config('app.timezone'))->toDateString(),
            ],
        ]);
    }

    public function categories(Request $request): JsonResponse
    {
        $user = $this->admin($request);
        $counts = Service::query()->selectRaw('COUNT(*)')
            ->whereColumn('services.salon_id', 'service_categories.salon_id')
            ->whereColumn('services.category', 'service_categories.name');
        $categories = ServiceCategory::where('salon_id', $user->salon_id)
            ->select(['id', 'name'])->selectSub($counts, 'service_count')->orderBy('name')->get();

        return response()->json(['data' => $categories]);
    }

    public function saveCategory(Request $request, ?int $category = null): JsonResponse
    {
        $user = $this->admin($request);
        $name = $request->validate(['name' => ['required', 'string', 'max:120']])['name'];
        $key = Str::lower($name);
        if ($key === 'pending category') {
            throw ValidationException::withMessages(['name' => 'Pending category is reserved for uncategorized services.']);
        }

        $record = ServiceCategory::resolveConnection()->transaction(function () use ($user, $category, $name, $key): ServiceCategory {
            Salon::whereKey($user->salon_id)->lockForUpdate()->firstOrFail();
            $scope = ServiceCategory::where('salon_id', $user->salon_id);
            $record = $category === null ? new ServiceCategory : (clone $scope)->findOrFail($category);
            if ($scope->where('name_key', $key)->whereKeyNot($record->id ?? 0)->exists()) {
                throw ValidationException::withMessages(['name' => 'This category name already exists.']);
            }
            if ($record->exists) {
                Service::where('salon_id', $user->salon_id)->where('category', $record->name)->update(['category' => $name]);
            }
            $record->fill(['salon_id' => $user->salon_id, 'name' => $name, 'name_key' => $key])->save();

            return $record;
        });

        return response()->json(['data' => $record->only(['id', 'name'])], $category === null ? 201 : 200);
    }

    public function deleteCategory(Request $request, int $category): JsonResponse
    {
        $user = $this->admin($request);
        ServiceCategory::resolveConnection()->transaction(function () use ($user, $category): void {
            Salon::whereKey($user->salon_id)->lockForUpdate()->firstOrFail();
            $record = ServiceCategory::where('salon_id', $user->salon_id)->findOrFail($category);
            Service::where('salon_id', $user->salon_id)->where('category', $record->name)->update(['category' => null]);
            $record->delete();
        });

        return response()->json(['data' => null]);
    }

    public function activateService(Request $request, int $service): JsonResponse
    {
        return $this->setServiceAvailability($request, $service, true);
    }

    public function deactivateService(Request $request, int $service): JsonResponse
    {
        return $this->setServiceAvailability($request, $service, false);
    }

    private function setServiceAvailability(Request $request, int $service, bool $active): JsonResponse
    {
        $user = $this->admin($request);
        $record = Service::resolveConnection()->transaction(function () use ($user, $service, $active): Service {
            Salon::query()->lockForUpdate()->findOrFail($user->salon_id);
            $record = Service::where('salon_id', $user->salon_id)->findOrFail($service);
            $record->forceFill(['active' => $active])->save();

            return $record;
        });

        return response()->json([
            'data' => $record,
        ]);
    }

    public function saveService(Request $request, ?int $service = null): JsonResponse
    {
        $user = $this->admin($request);
        $input = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'category' => ['sometimes', 'nullable', 'string', 'max:120'],
            'base_price' => self::MONEY,
            'inventory' => ['sometimes', 'array', 'list'],
            'inventory.*' => ['required', 'array:product_id,quantity'],
            'inventory.*.product_id' => ['required', 'integer', 'distinct', Rule::exists('products', 'id')->where('salon_id', $user->salon_id)],
            'inventory.*.quantity' => self::QUANTITY,
        ]);

        $record = Service::resolveConnection()->transaction(function () use ($user, $service, $input): Service {
            Salon::whereKey($user->salon_id)->lockForUpdate()->firstOrFail();
            if (isset($input['category'])) {
                $category = ServiceCategory::where('salon_id', $user->salon_id)
                    ->where('name_key', Str::lower($input['category']))->first();
                if ($category === null) {
                    throw ValidationException::withMessages(['category' => 'Select an existing service category.']);
                }
                $input['category'] = $category->name;
            }
            $record = $service === null ? new Service : Service::where('salon_id', $user->salon_id)
                ->lockForUpdate()
                ->findOrFail($service);
            $record->fill([
                'salon_id' => $user->salon_id, 'name' => $input['name'],
                'base_price' => $input['base_price'],
                'duration_minutes' => $record->exists ? $record->duration_minutes : self::DEFAULT_SERVICE_DURATION_MINUTES,
            ] + array_intersect_key($input, ['category' => true]))->save();
            if (array_key_exists('inventory', $input)) {
                $items = [];
                foreach ($input['inventory'] as $item) {
                    $items[$item['product_id']] = ['quantity' => $item['quantity']];
                }
                $record->inventory()->sync($items);
            }

            return $record->load('inventory');
        });

        return response()->json([
            'data' => $record,
        ], $service === null ? 201 : 200);
    }

    // Product form and branch balance.
    public function productForm(Request $request, int $product): JsonResponse
    {
        $user = $this->admin($request);
        $record = Product::where('salon_id', $user->salon_id)->findOrFail($product);
        $salon = Salon::findOrFail($user->salon_id);
        $balance = StockBalance::where('product_id', $product)->where('branch_id', $user->branch_id)->first();

        return response()->json([
            'data' => $record->toArray() + [
                'unit_locked' => $this->unitIsLocked($product),
                'on_hand_quantity' => $balance?->on_hand_quantity ?? '0.000',
                'weighted_avg_unit_cost' => $balance?->weighted_avg_unit_cost,
                'currency' => $salon->currency,
                'today' => today($salon->timezone ?? config('app.timezone'))->toDateString(),
            ],
        ]);
    }

    public function saveProduct(Request $request, ?int $product = null): JsonResponse
    {
        $user = $this->admin($request);
        $record = $product === null ? new Product : Product::where('salon_id', $user->salon_id)->findOrFail($product);
        $unique = Rule::unique('products', 'sku')->where('salon_id', $user->salon_id);
        if ($record->exists) {
            $unique->ignore($record);
        }
        $input = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'sku' => ['sometimes', 'required', 'string', 'max:60', $unique],
            'unit' => ['required', 'string', 'max:60'],
            'sale_price' => self::MONEY,
            'minimum_stock_level' => ['required', 'integer', 'between:0,99999'],
            'opening_stock' => $record->exists ? ['prohibited'] : ['sometimes', ...self::QUANTITY],
            'opening_purchase_cost' => $record->exists ? ['prohibited']
                : ['required_with:opening_stock', Rule::prohibitedIf(fn () => ! $request->filled('opening_stock')), 'regex:/^\d{1,6}(\.\d{1,2})?$/'],
        ]);
        $openingStock = $input['opening_stock'] ?? null;
        $openingCost = $input['opening_purchase_cost'] ?? null;
        unset($input['opening_stock'], $input['opening_purchase_cost']);

        Product::resolveConnection()->transaction(function () use ($user, $record, $input, $openingStock, $openingCost): void {
            $current = $record->exists ? Product::query()->lockForUpdate()->findOrFail($record->id) : $record;
            if ($current->exists && $current->unit !== $input['unit'] && $this->unitIsLocked($current->id)) {
                throw ValidationException::withMessages(['unit' => 'The unit is already used by stock movements or services.']);
            }
            if (! $current->exists && ! array_key_exists('sku', $input)) {
                $input['sku'] = 'INV-'.Str::ulid();
            }
            $current->fill($input + ['salon_id' => $user->salon_id])->save();
            if ($openingStock !== null) {
                $timezone = Salon::findOrFail($user->salon_id)->timezone ?? config('app.timezone');
                $this->moveStock($user, $current->id, 'receipt', [
                    'quantity' => $openingStock,
                    'purchase_cost' => $openingCost,
                    'receipt_date' => today($timezone)->toDateString(),
                ], null);
            }
        });

        return response()->json([
            'data' => $record->refresh(),
        ], $product === null ? 201 : 200);
    }

    private function unitIsLocked(int $product): bool
    {
        return StockMovement::where('product_id', $product)->exists()
            || Service::whereHas('inventory', fn ($query) => $query->whereKey($product))->exists();
    }

    // Stock receipt, correction, and quantity actions.
    public function receive(Request $request, int $product): JsonResponse
    {
        $user = $this->admin($request);
        $timezone = Salon::findOrFail($user->salon_id)->timezone ?? config('app.timezone');
        $input = $request->validate([
            'quantity' => self::QUANTITY,
            'purchase_cost' => ['required', 'regex:/^\d{1,6}(\.\d{1,2})?$/'],
            'receipt_date' => ['required', 'date_format:Y-m-d', 'before_or_equal:'.today($timezone)->toDateString()],
            'minimum_stock_level' => ['sometimes', 'required', 'integer', 'between:0,99999'],
        ]);

        return $this->moveStock($user, $product, 'receipt', $input, $request->header('Idempotency-Key'));
    }

    public function adjust(Request $request, int $product): JsonResponse
    {
        $user = $this->admin($request);
        $input = $request->validate([
            'direction' => ['required', 'in:increase,decrease'],
            'quantity' => self::QUANTITY,
            'reason' => ['required', 'string', 'max:500'],
        ]);

        return $this->moveStock($user, $product, 'correction', $input, $request->header('Idempotency-Key'));
    }

    public function addQuantity(Request $request, int $product): JsonResponse
    {
        $user = $this->admin($request);
        $input = $request->validate(['quantity' => self::QUANTITY]);
        $key = $request->header('Idempotency-Key');
        if ($key === null) {
            throw ValidationException::withMessages(['idempotency_key' => 'Provide an Idempotency-Key header.']);
        }

        return $this->moveStock($user, $product, 'add_quantity', $input, $key);
    }

    /** Update the branch balance and movement history together, and safely replay keyed requests. */
    private function moveStock(User $user, int $product, string $kind, array $input, ?string $key): JsonResponse
    {
        abort_if($user->branch_id === null, 403);
        if ($key !== null && ! preg_match('/^[A-Za-z0-9._:-]{1,100}$/D', $key)) {
            throw ValidationException::withMessages(['idempotency_key' => 'Enter a valid Idempotency-Key header.']);
        }
        $input['quantity'] = $this->decimal($this->scaled($input['quantity'], 3), 3);
        $hash = hash('sha256', json_encode([$kind, $input], JSON_THROW_ON_ERROR));

        $movement = StockMovement::resolveConnection()->transaction(function () use ($user, $product, $kind, $input, $key, $hash): StockMovement {
            $item = Product::where('salon_id', $user->salon_id)->lockForUpdate()->findOrFail($product);
            $scope = ['product_id' => $product, 'branch_id' => $user->branch_id];
            if ($key !== null && $prior = StockMovement::where($scope)->where('idempotency_key', $key)->first()) {
                abort_unless(hash_equals($prior->payload_hash, $hash), 409, 'This idempotency key was used for a different stock request.');

                return $prior;
            }
            $balance = StockBalance::firstOrNew($scope);
            $before = $this->scaled($balance->on_hand_quantity ?? '0', 3);
            $quantity = $this->scaled($input['quantity'], 3);
            $delta = ($input['direction'] ?? null) === 'decrease' ? -$quantity : $quantity;
            $after = $before + $delta;
            if ($after < 0 || $after > 99999999) {
                throw ValidationException::withMessages(['quantity' => 'The resulting quantity is outside the supported stock range.']);
            }

            $average = $balance->weighted_avg_unit_cost;
            if ($kind === 'receipt') {
                $unitCost = $this->scaled($input['purchase_cost'], 4);
                $weighted = $before * $this->scaled($average ?? '0', 4) + $quantity * $unitCost;
                $average = $this->decimal(intdiv($weighted + intdiv($after, 2), $after), 4);
            } else {
                abort_if($average === null, 409, 'Receive stock to establish a cost basis first.');
                $unitCost = $this->scaled($average, 4);
            }

            if (array_key_exists('minimum_stock_level', $input)) {
                $item->update(['minimum_stock_level' => $input['minimum_stock_level']]);
            }

            $balance->fill([
                'on_hand_quantity' => $this->decimal($after, 3),
                'weighted_avg_unit_cost' => $average,
            ])->save();

            return StockMovement::create($scope + [
                'actor_id' => $user->id, 'kind' => $kind, 'quantity' => $this->decimal($delta, 3),
                'on_hand_quantity' => $balance->on_hand_quantity, 'unit_cost' => $this->decimal($unitCost, 4),
                'balance_unit_cost' => $average,
                'receipt_date' => $input['receipt_date'] ?? null, 'reason' => $input['reason'] ?? null,
                'idempotency_key' => $key, 'payload_hash' => $hash,
            ]);
        });

        return response()->json([
            'data' => [
                'product_id' => $product, 'stock_movement_id' => $movement->id,
                'on_hand_quantity' => $movement->on_hand_quantity,
            ],
        ], 201);
    }

    // Decimal conversions and access helpers.
    private function scaled(string $value, int $places): int
    {
        [$whole, $fraction] = array_pad(explode('.', $value, 2), 2, '');

        return (int) ($whole.str_pad($fraction, $places, '0'));
    }

    private function decimal(int $value, int $places): string
    {
        $digits = str_pad((string) abs($value), $places + 1, '0', STR_PAD_LEFT);

        return ($value < 0 ? '-' : '').substr($digits, 0, -$places).'.'.substr($digits, -$places);
    }

    private function admin(Request $request): User
    {
        $user = $request->user();
        abort_unless($user->role === 'salon_admin' && $user->salon_id !== null, 403);

        return $user;
    }
}
