<?php

namespace App\Http\Controllers;

use App\Http\ReadCache;
use App\Models\Appointment;
use App\Models\AppointmentService;
use App\Models\Attendance;
use App\Models\Chair;
use App\Models\Closure;
use App\Models\Customer;
use App\Models\Employee;
use App\Models\EmployeeLeave;
use App\Models\Invoice;
use App\Models\Product;
use App\Models\Refund;
use App\Models\SalaryPayment;
use App\Models\SalaryRate;
use App\Models\Salon;
use App\Models\Service;
use App\Models\Shift;
use App\Models\StockMovement;
use App\Models\Subscription;
use App\Models\TicketItem;
use App\Models\User;
use App\Models\Visit;
use Illuminate\Database\Query\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;

/**
 * Returns operational screen tables and record details.
 * Model-backed projections retain the existing JSON fields and pagination.
 */
class ScreenDataController extends SalonReadController
{
    // Receptionist dashboard and live floor.
    public function dashboard(Request $request): JsonResponse
    {
        $user = $this->staff($request, false);
        $today = today($this->timezone($user))->toDateString();
        $input = $this->filters($request, [
            'date' => ['nullable', 'date_format:Y-m-d'], 'employee_id' => ['nullable', 'integer', 'min:1'],
            'status' => ['nullable', 'in:confirmed,checked_in,in_service,completed,cancelled,left_without_service'],
        ]);
        $date = $input['date'] ?? $today;
        $base = $this->dates($this->appointmentRows($user), 'appointments.starts_at', ['from' => $date, 'to' => $date]);
        $this->equalFilters($base, ['employee_id' => 'appointments.employee_id'], $input);
        $this->search($base, ['customers.full_name', 'customers.mobile', 'employees.name'], $input['search'] ?? null);
        $rows = $this->filterAppointmentStatus(clone $base, $input['status'] ?? null)
            ->orderBy('appointments.starts_at')
            ->orderBy('appointments.id');
        $chairs = $this->chairRows($user)->where('chairs.active', true)->get();
        $invoices = Invoice::query()->toBase()->join('tickets', 'tickets.id', '=', 'invoices.ticket_id')
            ->join('visits', 'visits.id', '=', 'tickets.visit_id')->where('visits.branch_id', $user->branch_id)
            ->where('invoices.business_date', $date);
        $this->equalFilters($invoices, ['employee_id' => 'tickets.employee_id'], $input);
        $refunds = Refund::query()->toBase()->join('invoices', 'invoices.id', '=', 'refunds.invoice_id')
            ->join('tickets', 'tickets.id', '=', 'invoices.ticket_id')->join('visits', 'visits.id', '=', 'tickets.visit_id')
            ->where('visits.branch_id', $user->branch_id)->where('refunds.business_date', $date);
        $this->equalFilters($refunds, ['employee_id' => 'tickets.employee_id'], $input);

        return response()->json([
            'data' => [
                'date' => $date,
                'currency' => Salon::findOrFail($user->salon_id)->currency,
                'metrics' => ['appointments' => $base->count(), 'free_chairs' => $chairs->whereNull('visit_id')->count(),
                    'tickets_done' => (clone $invoices)->count(), 'net_collections' => $this->money($invoices->sum('invoices.amount') - $refunds->sum('refunds.amount'))],
                'appointments' => $this->page($rows, $input), 'chairs' => $chairs,
            ],
        ]);
    }

    public function floor(Request $request): JsonResponse
    {
        $user = $this->staff($request, false);
        $input = $this->filters($request, [
            'employee_id' => ['nullable', 'integer', 'min:1'],
            'chair_id' => ['nullable', 'integer', 'min:1'],
            'date' => ['nullable', 'date_format:Y-m-d'],
        ]);
        $upcoming = $this->appointmentRows($user)->where('appointments.status', 'confirmed')
            ->where('appointments.starts_at', '>=', now($this->timezone($user))->toDateTimeString());
        $this->equalFilters($upcoming, ['employee_id' => 'appointments.employee_id', 'chair_id' => 'appointments.chair_id'], $input);
        if (isset($input['date'])) {
            $this->dates($upcoming, 'appointments.starts_at', ['from' => $input['date'], 'to' => $input['date']]);
        }
        $this->search($upcoming, ['customers.full_name', 'customers.mobile', 'employees.name'], $input['search'] ?? null);

        return response()->json([
            'data' => [
                'chairs' => $this->withTicketDetails($this->chairRows($user)->where('chairs.active', true)->orderBy('chairs.name')->get()),
                'upcoming_reservations' => $this->withBookedServices($this->page($upcoming->orderBy('appointments.starts_at')->orderBy('appointments.id'), $input)),
                'waiting_queue' => $this->visitRows($user)->where('visits.status', 'waiting')->orderBy('visits.id')->limit(10)->get(),
            ],
        ]);
    }

    // Customer records and visit history.
    public function customers(Request $request): JsonResponse
    {
        $user = $this->staff($request, false);

        return ReadCache::remember($request, function () use ($request, $user): JsonResponse {
            $input = $this->filters($request, [
                'visit_status' => ['nullable', 'in:waiting,in_service,completed,left_without_service'],
                'last_visit' => ['nullable', 'date_format:Y-m-d'],
            ]);
            $query = $this->search($this->customerRows($user), ['full_name', 'mobile'], $input['search'] ?? null);
            $visits = Visit::query()->toBase()->whereColumn('customer_id', 'customers.id')
                ->where('branch_id', $user->branch_id);
            if (isset($input['visit_status'])) {
                $query->whereExists((clone $visits)->selectRaw('1')->where('status', $input['visit_status']));
            }
            if (isset($input['last_visit'])) {
                $query->where($visits->selectRaw('MAX(business_date)'), '=', $input['last_visit']);
            }

            return response()->json([
                'data' => $this->page($query->orderBy('full_name')->orderBy('id'), $input),
            ]);
        });
    }

    public function customer(Request $request, int $id): JsonResponse
    {
        $user = $this->staff($request, false);

        return ReadCache::remember($request, function () use ($user, $id): JsonResponse {
            return response()->json([
                'data' => $this->find($this->customerRows($user), 'id', $id),
            ]);
        });
    }

    public function customerHistory(Request $request, int $id): JsonResponse
    {
        $user = $this->staff($request, false);

        return ReadCache::remember($request, function () use ($request, $user, $id): JsonResponse {
            $customer = $this->find($this->customerRows($user), 'id', $id);
            $input = $this->filters($request, ['status' => ['nullable', 'in:waiting,in_service,completed,left_without_service']]);
            $visits = $this->dates($this->visitRows($user)->where('visits.customer_id', $id), 'visits.business_date', $input);
            $this->equalFilters($visits, ['status' => 'visits.status'], $input);
            $this->search($visits, ['visits.status', 'chairs.name'], $input['search'] ?? null);

            $page = $this->page($visits->orderByDesc('visits.id'), $input);
            $this->withTicketDetails($page->getCollection());

            return response()->json([
                'data' => ['customer' => $customer, 'visits' => $page],
            ]);
        });
    }

    // Appointment and reminder tables.
    public function appointments(Request $request): JsonResponse
    {
        return $this->appointmentTable($request, false);
    }

    public function reminders(Request $request): JsonResponse
    {
        return $this->appointmentTable($request, true);
    }

    private function appointmentTable(Request $request, bool $reminders): JsonResponse
    {
        $user = $this->staff($request, false);

        return ReadCache::remember($request, function () use ($request, $user, $reminders): JsonResponse {
            $input = $this->filters($request, ['status' => ['nullable', 'in:confirmed,checked_in,in_service,completed,cancelled,left_without_service'],
                'employee_id' => ['nullable', 'integer', 'min:1'], 'date' => ['nullable', 'date_format:Y-m-d'],
                'outcome' => ['nullable', 'in:pending,contacted,no_response'], 'appointment_id' => ['nullable', 'integer', 'min:1']]);
            if (isset($input['date'])) {
                $input['from'] = $input['to'] = $input['date'];
            }
            $query = $this->dates($this->appointmentRows($user), 'appointments.starts_at', $input);
            if ($reminders) {
                $query->where('appointments.status', 'confirmed');
                if (! isset($input['from']) && ! isset($input['to']) && ! isset($input['appointment_id'])) {
                    $query->where('appointments.starts_at', '>=', now($this->timezone($user))->toDateTimeString());
                }
                $this->equalFilters($query, ['outcome' => 'appointments.reminder_outcome', 'appointment_id' => 'appointments.id'], $input);
            }
            $this->equalFilters($query, ['employee_id' => 'appointments.employee_id'], $input);
            $this->search($query, ['customers.full_name', 'customers.mobile', 'employees.name'], $input['search'] ?? null);

            $this->filterAppointmentStatus($query, $input['status'] ?? null);

            $page = $this->page($query->orderBy('appointments.starts_at')->orderBy('appointments.id'), $input);
            return response()->json([
                'data' => $this->withBookedServices($page),
            ]);
        });
    }

    private function filterAppointmentStatus(Builder $query, ?string $status): Builder
    {
        $query->leftJoin('visits', function ($join): void {
            $join->on('visits.appointment_id', '=', 'appointments.id')
                ->on('visits.branch_id', '=', 'appointments.branch_id');
        })->leftJoin('tickets', 'tickets.visit_id', '=', 'visits.id')
            ->addSelect('visits.id as visit_id', 'visits.status as visit_status', 'tickets.id as ticket_id', 'tickets.status as ticket_status');

        if ($status === 'left_without_service') {
            $query->where('visits.status', 'left_without_service');
        } elseif ($status === 'in_service') {
            $query->where('visits.status', 'in_service')->where('tickets.status', 'open');
        } elseif ($status !== null) {
            $query->where('appointments.status', $status);
            if ($status === 'checked_in') {
                $query->where(fn (Builder $visits) => $visits->whereNull('visits.status')
                    ->orWhereNotIn('visits.status', ['left_without_service', 'in_service']));
            }
        }

        return $query;
    }

    private function withBookedServices(LengthAwarePaginator $page): LengthAwarePaginator
    {
        $services = AppointmentService::query()->toBase()
            ->whereIn('appointment_id', $page->getCollection()
                ->pluck('id'))
            ->orderBy('id')
            ->get(['appointment_id', 'service_id', 'name', 'duration_minutes'])
            ->groupBy('appointment_id');
        return $page->through(fn ($row) => (array) $row + ['services' => $services->get($row->id, [])]);
    }

    // Visit, ticket, and invoice details.
    public function visits(Request $request): JsonResponse
    {
        $user = $this->staff($request, false);
        $input = $this->filters($request, [
            'status' => ['nullable', 'in:waiting,in_service,completed,left_without_service'],
            'employee_id' => ['nullable', 'integer', 'min:1'],
            'chair_id' => ['nullable', 'integer', 'min:1'],
            'arrival_date' => ['nullable', 'date_format:Y-m-d'],
        ]);
        $query = $this->dates($this->visitRows($user), 'visits.business_date', $input);
        $this->equalFilters($query, [
            'status' => 'visits.status',
            'employee_id' => 'tickets.employee_id',
            'chair_id' => 'visits.chair_id',
            'arrival_date' => 'visits.business_date',
        ], $input);
        $this->search($query, ['customers.full_name', 'customers.mobile', 'chairs.name', 'employees.name', 'tickets.id'], $input['search'] ?? null);
        $page = $this->page($query->orderByDesc('visits.business_date')->orderBy('visits.queue_number')->orderBy('visits.id'), $input);
        $this->withTicketDetails($page->getCollection());

        return response()->json([
            'data' => $page,
        ]);
    }

    public function visit(Request $request, int $id): JsonResponse
    {
        $row = $this->find($this->visitRows($this->staff($request, false)), 'visits.id', $id);
        $items = $row->ticket_id ? $this->ticketItems($row->ticket_id) : collect();
        $booked = $row->appointment_id ? AppointmentService::query()->toBase()
            ->where('appointment_id', $row->appointment_id)
            ->orderBy('id')
            ->get() : collect();

        $booking = $row->appointment_id ? Appointment::where('branch_id', $row->branch_id)
            ->find($row->appointment_id, ['chair_id', 'starts_at']) : null;

        return response()->json([
            'data' => ['visit' => $row, 'items' => $items, 'booked_services' => $booked,
                'booked_chair_id' => $booking?->chair_id, 'booked_starts_at' => $booking?->starts_at,
                'duration_minutes' => $row->ticket_id ? $items->sum(fn ($item) => $item->duration_minutes * $item->quantity) : $booked->sum('duration_minutes')],
        ]);
    }

    public function ticket(Request $request, int $id): JsonResponse
    {
        $row = $this->find($this->visitRows($this->staff($request, false)), 'tickets.id', $id);
        $invoice = Invoice::query()->toBase()
            ->where('ticket_id', $id)
            ->first(['id', 'amount', 'currency', 'payment_method', 'reference', 'business_date']);

        return response()->json([
            'data' => [
                'visit' => $row,
                'items' => $this->ticketItems($id),
                'invoice' => $invoice,
            ],
        ]);
    }

    // Service catalog and branch inventory.
    public function services(Request $request): JsonResponse
    {
        $user = $this->staff($request, false);

        return ReadCache::remember($request, function () use ($request, $user): JsonResponse {
            $input = $this->filters($request, [
                'category' => ['nullable', 'string', 'max:120'], 'category_pending' => ['nullable', 'boolean'],
                'active' => ['nullable', 'boolean'],
            ]);
            $query = $this->search(Service::query()->toBase()->where('salon_id', $user->salon_id), ['name', 'category'], $input['search'] ?? null);
            $this->equalFilters($query, ['category' => 'category', 'active' => 'active'], $input);
            if ($input['category_pending'] ?? false) {
                $query->where(fn ($rows) => $rows->whereNull('category')->orWhere('category', ''));
            }
            $rows = $this->page($query->orderBy('name')->orderBy('id'), $input);
            $inventory = Service::with('inventory:id,name,sku,unit')->where('salon_id', $user->salon_id)
                ->whereKey($rows->getCollection()->pluck('id')->all())->get()->keyBy('id');
            $currency = Salon::findOrFail($user->salon_id)->currency;
            $rows->through(fn ($row) => (array) $row + [
                'inventory' => $inventory->get($row->id)?->inventory ?? [], 'currency' => $currency,
            ]);

            $categories = Service::categoryNames($user->salon_id);

            return response()->json([
                'data' => $rows->toArray() + ['categories' => $categories],
            ]);
        }, ReadCache::STABLE_DATA_TTL);
    }

    public function products(Request $request): JsonResponse
    {
        $user = $this->staff($request);

        return ReadCache::remember($request, function () use ($request, $user): JsonResponse {
            $input = $this->inventoryFilters($request);

            return response()->json([
                'data' => $this->page($this->productsQuery($user, $input)
                    ->orderBy('products.name')
                    ->orderBy('products.id'), $input),
            ]);
        });
    }

    public function inventory(Request $request): JsonResponse
    {
        $user = $this->staff($request);

        return ReadCache::remember($request, function () use ($request, $user): JsonResponse {
            $input = $this->inventoryFilters($request);
            $query = $this->productsQuery($user, $input);
            $valuation = 'COALESCE(stock_balances.on_hand_quantity, 0) * COALESCE(stock_balances.weighted_avg_unit_cost, 0)';
            $total = (clone $query)->select([])->selectRaw("COALESCE(SUM($valuation), 0) AS total")->first()->total;
            $alert = (clone $query)->whereRaw('COALESCE(stock_balances.on_hand_quantity, 0) <= products.minimum_stock_level');

            return response()->json([
                'data' => [
                    'metrics' => [
                        'products' => (clone $query)->count(),
                        'low_stock' => (clone $alert)->count(),
                        'stock_value' => $this->money($total),
                        'out_of_stock' => (clone $query)->whereRaw('COALESCE(stock_balances.on_hand_quantity, 0) = 0')->count(),
                    ],
                    'valuation' => $this->page($query->orderBy('products.name')->orderBy('products.id'), $input),
                    'alert_page' => $this->page((clone $alert)->orderBy('products.name')->orderBy('products.id'), $input),
                    'alerts' => $alert->orderBy('products.name')
                        ->orderBy('products.id')
                        ->limit(10)
                        ->get(),
                ],
            ]);
        });
    }

    // Stock history and correction tables.
    public function stockHistory(Request $request): JsonResponse
    {
        return $this->stockTable($request);
    }

    public function stockCorrections(Request $request): JsonResponse
    {
        return $this->stockTable($request, null, 'correction');
    }

    public function productHistory(Request $request, int $id): JsonResponse
    {
        return $this->stockTable($request, $id);
    }

    private function stockTable(Request $request, ?int $product = null, ?string $kind = null): JsonResponse
    {
        $user = $this->staff($request);

        return ReadCache::remember($request, function () use ($request, $user, $product, $kind): JsonResponse {
            $input = $this->filters($request, ['product_id' => ['nullable', 'integer', 'min:1'],
                'kind' => ['nullable', 'in:receipt,correction,add_quantity,checkout']]);
            $query = StockMovement::query()->toBase()->join('products', 'products.id', '=', 'stock_movements.product_id')
                ->join('users', 'users.id', '=', 'stock_movements.actor_id')->where('products.salon_id', $user->salon_id)
                ->where('stock_movements.branch_id', $user->branch_id)->select([
                    'stock_movements.id', 'stock_movements.product_id', 'products.name as product_name', 'products.sku',
                    'stock_movements.kind', 'stock_movements.quantity', 'stock_movements.on_hand_quantity', 'stock_movements.unit_cost',
                    'stock_movements.grn_reference', 'stock_movements.receipt_date',
                    'stock_movements.reason', 'users.name as actor', 'stock_movements.created_at',
                ]);
            if ($product !== null) {
                $this->find(Product::query()->toBase()->where('salon_id', $user->salon_id), 'id', $product);
                $input['product_id'] = $product;
            }
            if ($kind !== null) {
                $input['kind'] = $kind;
            }
            $this->dates($query, 'stock_movements.created_at', $input);
            $this->equalFilters($query, ['product_id' => 'stock_movements.product_id', 'kind' => 'stock_movements.kind'], $input);
            $this->search($query, ['products.name', 'products.sku', 'stock_movements.grn_reference', 'stock_movements.reason', 'users.name'], $input['search'] ?? null);

            return response()->json([
                'data' => $this->page($query->orderByDesc('stock_movements.id'), $input),
            ]);
        });
    }

    // Employee directory, profile, and HR tables.
    public function employees(Request $request): JsonResponse
    {
        $user = $this->staff($request);

        return ReadCache::remember($request, function () use ($request, $user): JsonResponse {
            $input = $this->filters($request, ['role' => ['nullable', 'in:stylist,barber,receptionist'], 'active' => ['nullable', 'boolean']]);
            $query = $this->equalFilters($this->employeeRows($user), ['role' => 'role', 'active' => 'active'], $input);
            $this->search($query, ['name', 'phone'], $input['search'] ?? null);
            $ids = (clone $query)->select('id');
            $day = today($this->timezone($user))->toDateString();
            $now = now($this->timezone($user))->toDateTimeString();
            $attendance = fn ($status) => Attendance::query()->toBase()->whereIn('employee_id', clone $ids)
                ->where('business_date', $day)->whereIn('status', $status)->count();

            return response()->json([
                'data' => [
                    'employees' => $this->page((clone $query)->orderBy('name')->orderBy('id'), $input),
                    'metrics' => ['employees' => $query->count(), 'working_today' => $attendance(['present', 'late']),
                        'scheduled' => Shift::query()->toBase()
                            ->whereIn('employee_id', clone $ids)
                            ->where('business_date', $day)
                            ->where('is_day_off', false)
                            ->count(),
                        'on_leave' => EmployeeLeave::query()->toBase()
                            ->whereIn('employee_id', $ids)
                            ->where('status', 'approved')
                            ->where('starts_at', '<=', $now)
                            ->where('ends_at', '>', $now)
                            ->distinct()
                            ->count('employee_id')],
                    'role_chart' => (clone $query)
                        ->select('role')
                        ->selectRaw('COUNT(*) AS employee_count')
                        ->groupBy('role')
                        ->orderBy('role')
                        ->get(),
                ],
            ]);
        });
    }

    public function employee(Request $request, int $id): JsonResponse
    {
        $user = $this->staff($request);

        return ReadCache::remember($request, function () use ($request, $user, $id): JsonResponse {
            $employee = $this->find($this->employeeRows($user), 'id', $id);
            $input = $this->filters($request);
            $rates = SalaryRate::query()->toBase()->where('employee_id', $id);
            $today = today($this->timezone($user))->toDateString();

            return response()->json([
                'data' => [
                    'employee' => $employee,
                    'currency' => Salon::findOrFail($user->salon_id)->currency,
                    'fixed_monthly_salary' => (clone $rates)
                        ->where('effective_date', '<=', $today)
                        ->orderByDesc('effective_date')
                        ->value('amount'),
                    'salary_rates' => $this->page($this->dates($rates, 'effective_date', $input)->orderByDesc('effective_date'), $input),
                    'recent_payments' => SalaryPayment::query()->toBase()
                        ->where('employee_id', $id)
                        ->orderByDesc('salary_month')
                        ->limit(10)
                        ->get(),
                ],
            ]);
        });
    }

    public function shifts(Request $request): JsonResponse
    {
        return $this->hrTable($request, Shift::class, 'business_date', ['is_day_off' => ['nullable', 'boolean']]);
    }

    public function attendance(Request $request): JsonResponse
    {
        return $this->hrTable($request, Attendance::class, 'business_date', ['status' => ['nullable', 'in:present,late,absent,leave']]);
    }

    public function leaves(Request $request): JsonResponse
    {
        return $this->hrTable($request, EmployeeLeave::class, 'starts_at', ['status' => ['nullable', 'in:pending,approved,rejected,cancelled']]);
    }

    public function salaryPayments(Request $request): JsonResponse
    {
        return $this->hrTable($request, SalaryPayment::class, 'paid_at', [
            'salary_month' => ['nullable', 'date_format:Y-m'], 'payment_method' => ['nullable', 'in:cash,bank_transfer'],
        ]);
    }

    private function hrTable(Request $request, string $model, string $date, array $rules): JsonResponse
    {
        $user = $this->staff($request);

        return ReadCache::remember($request, function () use ($request, $user, $model, $date, $rules): JsonResponse {
            $input = $this->filters($request, $rules + ['employee_id' => ['nullable', 'integer', 'min:1']]);
            $query = $model::query()->toBase();
            $table = $query->from;
            $query->join('employees', 'employees.id', '=', "$table.employee_id")
                ->where('employees.salon_id', $user->salon_id)->where('employees.branch_id', $user->branch_id)
                ->select("$table.*", 'employees.name as employee_name', 'employees.role as employee_role');
            if ($model === EmployeeLeave::class) {
                if (isset($input['from'])) {
                    $query->where('employee_leaves.ends_at', '>', $input['from']);
                }
                $this->dates($query, "$table.$date", array_intersect_key($input, ['to' => true]));
            } else {
                $this->dates($query, "$table.$date", $input);
            }
            $columns = [];
            foreach (['employee_id', ...array_keys($rules)] as $field) {
                $columns[$field] = "$table.$field";
            }
            $this->equalFilters($query, $columns, $input);
            $searchColumns = ['employees.name', 'employees.phone'];
            if ($model === SalaryPayment::class) {
                $searchColumns[] = "$table.salary_month";
            }
            $this->search($query, $searchColumns, $input['search'] ?? null);

            return response()->json([
                'data' => $this->page($query->orderByDesc("$table.$date")->orderByDesc("$table.id"), $input),
            ]);
        });
    }

    // Salon settings lists and subscription history.
    public function chairs(Request $request): JsonResponse
    {
        $user = $this->staff($request);
        $input = $this->filters($request, ['active' => ['nullable', 'boolean']]);
        $query = $this->equalFilters($this->chairRows($user), ['active' => 'chairs.active'], $input);
        $this->search($query, ['chairs.name', 'customers.full_name'], $input['search'] ?? null);

        return response()->json([
            'data' => $this->page($query->orderBy('chairs.name')->orderBy('chairs.id'), $input),
        ]);
    }

    public function closures(Request $request): JsonResponse
    {
        $user = $this->staff($request);

        return ReadCache::remember($request, function () use ($request, $user): JsonResponse {
            $input = $this->filters($request, ['repeats_yearly' => ['nullable', 'boolean'], 'is_all_day' => ['nullable', 'boolean']]);
            $query = $this->dates(Closure::query()->toBase()->where('salon_id', $user->salon_id), 'closure_date', $input);
            $this->equalFilters($query, ['repeats_yearly' => 'repeats_yearly', 'is_all_day' => 'is_all_day'], $input);
            $this->search($query, ['name'], $input['search'] ?? null);

            return response()->json([
                'data' => $this->page($query->orderBy('closure_date')->orderBy('id'), $input),
            ]);
        }, 60);
    }

    public function subscription(Request $request): JsonResponse
    {
        $user = $this->staff($request);

        return ReadCache::remember($request, function () use ($request, $user): JsonResponse {
            $input = $this->filters($request, [
                'status' => ['nullable', 'in:active,scheduled,expired,superseded'],
            ]);
            $today = today($this->timezone($user))->toDateString();
            $history = Subscription::query()->toBase()->join('packages', 'packages.id', '=', 'subscriptions.package_id')
                ->where('subscriptions.salon_id', $user->salon_id)->select('subscriptions.id', 'package_id', 'packages.name as package_name',
                    'starts_on', 'ends_before', 'superseded_at', 'renewal_note', 'charged_amount')
                ->orderByDesc('starts_on')
                ->orderByDesc('subscriptions.id');
            $current = (clone $history)
                ->whereNull('superseded_at')
                ->where('starts_on', '<=', $today)
                ->where('ends_before', '>', $today)
                ->first();

            match ($input['status'] ?? null) {
                'active' => $history->whereNull('superseded_at')->where('starts_on', '<=', $today)->where('ends_before', '>', $today),
                'scheduled' => $history->whereNull('superseded_at')->where('starts_on', '>', $today),
                'expired' => $history->whereNull('superseded_at')->where('starts_on', '<=', $today)->where('ends_before', '<=', $today),
                'superseded' => $history->whereNotNull('superseded_at'),
                default => null,
            };
            $this->dates($history, 'starts_on', $input);
            $this->search($history, ['packages.name'], $input['search'] ?? null);

            return response()->json([
                'data' => [
                    'today' => $today,
                    'current_subscription' => $current,
                    'history' => $this->page($history, $input),
                ],
            ]);
        });
    }

    // Shared screen queries.
    private function customerRows(User $user): Builder
    {
        $visits = Visit::query()->toBase()->whereColumn('customer_id', 'customers.id')->where('branch_id', $user->branch_id);
        $count = fn (string $status) => (clone $visits)->selectRaw('COUNT(*)')->where('status', $status);

        return Customer::query()->toBase()
            ->where('salon_id', $user->salon_id)
            ->select('id', 'full_name', 'mobile', 'gender', 'notes', 'created_at')
            ->selectSub($count('waiting'), 'waiting_visits')
            ->selectSub($count('in_service'), 'in_service_visits')
            ->selectSub($count('left_without_service'), 'left_without_service_visits')
            ->selectSub($count('completed'), 'completed_visits')
            ->selectSub((clone $visits)->selectRaw('MAX(business_date)'), 'last_visit')
            ->selectSub(Invoice::query()->toBase()->join('tickets', 'tickets.id', '=', 'invoices.ticket_id')
                ->join('visits', 'visits.id', '=', 'tickets.visit_id')->selectRaw('SUM(invoices.amount)')
                ->whereColumn('visits.customer_id', 'customers.id')->where('visits.branch_id', $user->branch_id), 'lifetime_paid')
            ->selectSub(Salon::query()->whereKey($user->salon_id)->select('currency'), 'currency');
    }

    private function appointmentRows(User $user): Builder
    {
        $duration = AppointmentService::query()->toBase()
            ->selectRaw('SUM(duration_minutes)')
            ->whereColumn('appointment_id', 'appointments.id');

        return Appointment::query()->toBase()->join('customers', 'customers.id', '=', 'appointments.customer_id')
            ->join('employees', 'employees.id', '=', 'appointments.employee_id')
            ->leftJoin('chairs', 'chairs.id', '=', 'appointments.chair_id')->where('appointments.branch_id', $user->branch_id)
            ->select('appointments.id', 'appointments.customer_id', 'customers.full_name as customer_name', 'customers.mobile',
                'appointments.employee_id', 'employees.name as employee_name', 'appointments.starts_at', 'appointments.ends_at', 'appointments.status',
                'appointments.reminder_outcome', 'appointments.reminded_at', 'appointments.chair_id', 'chairs.name as chair_name')
            ->selectSub($duration, 'duration_minutes');
    }

    private function visitRows(User $user): Builder
    {
        return Visit::query()->toBase()->join('customers', 'customers.id', '=', 'visits.customer_id')
            ->leftJoin('chairs', 'chairs.id', '=', 'visits.chair_id')->leftJoin('tickets', 'tickets.visit_id', '=', 'visits.id')
            ->leftJoin('employees', 'employees.id', '=', 'tickets.employee_id')->where('visits.branch_id', $user->branch_id)
            ->select('visits.*', 'customers.full_name as customer_name', 'customers.mobile', 'chairs.name as chair_name',
                'tickets.id as ticket_id', 'tickets.status as ticket_status', 'employees.name as employee_name');
    }

    private function chairRows(User $user): Builder
    {
        return Chair::query()->toBase()
            ->leftJoin('visits', fn ($join) => $join->on('visits.chair_id', '=', 'chairs.id')
                ->where('visits.status', 'in_service'))
            ->leftJoin('customers', 'customers.id', '=', 'visits.customer_id')->leftJoin('tickets', 'tickets.visit_id', '=', 'visits.id')
            ->leftJoin('employees', 'employees.id', '=', 'tickets.employee_id')->where('chairs.branch_id', $user->branch_id)
            ->select('chairs.id', 'chairs.name', 'chairs.active', 'chairs.description', 'visits.id as visit_id', 'customers.full_name as customer_name', 'customers.mobile',
                'tickets.id as ticket_id', 'employees.name as employee_name')
            ->selectRaw("COALESCE(visits.started_at, visits.updated_at) AS started_at")
            ->selectRaw("CASE WHEN chairs.active = FALSE THEN 'inactive' WHEN visits.id IS NULL THEN 'free' ELSE 'in_service' END AS live_state");
    }

    private function withTicketDetails(Collection $rows): Collection
    {
        $ids = $rows->pluck('ticket_id')->filter();
        $items = TicketItem::query()->toBase()->whereIn('ticket_id', $ids)->orderBy('id')
            ->get(['ticket_id', 'name', 'unit_price', 'quantity', 'duration_minutes'])->groupBy('ticket_id');
        $invoices = Invoice::query()->toBase()->whereIn('ticket_id', $ids)
            ->get(['ticket_id', 'amount', 'currency'])->keyBy('ticket_id');
        foreach ($rows as $row) {
            $lines = $items->get($row->ticket_id, collect());
            $invoice = $invoices->get($row->ticket_id);
            $row->service_names = $lines->pluck('name')->all();
            $row->duration_minutes = $row->ticket_id ? $lines->sum(fn ($item) => $item->duration_minutes * $item->quantity) : null;
            $row->ticket_total = $row->ticket_id ? $this->money($lines->sum(fn ($item) => $item->unit_price * $item->quantity)) : null;
            $row->amount = $invoice?->amount;
            $row->currency = $invoice?->currency;
        }

        return $rows;
    }

    private function ticketItems(int $ticket): Collection
    {
        return TicketItem::query()->toBase()->where('ticket_id', $ticket)->orderBy('id')
            ->get(['id', 'service_id', 'product_id', 'name', 'unit_price', 'duration_minutes', 'quantity', 'completed_at']);
    }

    private function inventoryFilters(Request $request): array
    {
        return $this->filters($request, ['stock_status' => ['nullable', 'in:out,low,in_stock']]);
    }

    private function productsQuery(User $user, array $input): Builder
    {
        $quantity = 'COALESCE(stock_balances.on_hand_quantity, 0)';
        $query = Product::query()->toBase()->leftJoin('stock_balances', fn ($join) => $join->on('stock_balances.product_id', '=', 'products.id')
            ->where('stock_balances.branch_id', $user->branch_id))->where('products.salon_id', $user->salon_id)
            ->join('salons', 'salons.id', '=', 'products.salon_id')
            ->select('products.id', 'products.salon_id', 'products.name', 'products.sku', 'products.unit',
                'products.sale_price', 'products.minimum_stock_level', 'products.created_at', 'products.updated_at',
                'stock_balances.weighted_avg_unit_cost', 'salons.currency')->selectRaw("$quantity AS on_hand_quantity");
        match ($input['stock_status'] ?? null) {
            'out' => $query->whereRaw("$quantity = 0"),
            'low' => $query->whereRaw("$quantity > 0 AND $quantity <= products.minimum_stock_level"),
            'in_stock' => $query->whereRaw("$quantity > products.minimum_stock_level"),
            default => null,
        };

        return $this->search($query, ['products.name', 'products.sku'], $input['search'] ?? null);
    }

    private function employeeRows(User $user): Builder
    {
        return Employee::query()->toBase()->where('salon_id', $user->salon_id)->where('branch_id', $user->branch_id);
    }

    private function find(Builder $query, string $column, int $id): object
    {
        $row = $query->where($column, $id)->first();
        abort_if($row === null, 404);

        return $row;
    }
}
