<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\AppointmentService;
use App\Models\Branch;
use App\Models\Chair;
use App\Models\Closure;
use App\Models\Customer;
use App\Models\DailyClosing;
use App\Models\Employee;
use App\Models\EmployeeLeave;
use App\Models\Invoice;
use App\Models\OpeningHour;
use App\Models\Product;
use App\Models\Salon;
use App\Models\Service;
use App\Models\Shift;
use App\Models\StockBalance;
use App\Models\StockMovement;
use App\Models\Ticket;
use App\Models\TicketItem;
use App\Models\User;
use App\Models\Visit;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/** Handles customer, booking, queue, ticket, and checkout actions. */
class FrontDeskCustomersController extends Controller
{
    // Front desk form data and customer records.
    public function formOptions(Request $request): JsonResponse
    {
        $user = $this->staff($request);
        $input = $request->validate([
            'search' => ['nullable', 'string', 'max:120'],
            'all_customers' => ['sometimes', 'boolean'],
            'include_inactive_staff' => ['sometimes', 'boolean'],
        ]);
        $search = $input['search'] ?? null;
        $customers = Customer::where('salon_id', $user->salon_id);
        if ($search !== null) {
            $customers->where(fn ($query) => $query->where('full_name', 'like', '%'.$search.'%')->orWhere('mobile', 'like', '%'.$search.'%'));
        }

        $customers->orderBy('full_name')->orderBy('id');
        $customerFields = ['id', 'full_name', 'mobile'];

        return response()->json([
            'data' => [
                'currency' => Salon::findOrFail($user->salon_id)->currency,
                'customers' => ($input['all_customers'] ?? false)
                    ? ['data' => $customers->get($customerFields)]
                    : $customers->paginate(25, $customerFields),
                'services' => Service::where('salon_id', $user->salon_id)
                    ->where('active', true)
                    ->orderBy('name')
                    ->get(['id', 'name', 'base_price', 'duration_minutes']),
                'employees' => Employee::where('branch_id', $user->branch_id)->where('salon_id', $user->salon_id)
                    ->when(! ($input['include_inactive_staff'] ?? false), fn ($query) => $query->where('active', true))
                    ->where('role', '!=', 'receptionist')
                    ->orderBy('name')
                    ->get(['id', 'name', 'role']),
                'chairs' => Chair::where('branch_id', $user->branch_id)
                    ->where('salon_id', $user->salon_id)
                    ->where('active', true)
                    ->orderBy('name')
                    ->get(['id', 'name']),
            ],
        ]);
    }

    public function saveCustomer(Request $request, ?int $customer = null): JsonResponse
    {
        $user = $this->staff($request);
        $input = $request->validate([
            'full_name' => ['required', 'string', 'max:120'],
            'mobile' => ['required', 'string', 'regex:/^\+?[0-9][0-9 ()-]{6,29}$/'],
            'gender' => ['nullable', 'string', 'max:40'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);
        $input['mobile'] = preg_replace('/\D/', '', $input['mobile']);
        if (strlen($input['mobile']) < 7) {
            $this->invalid('mobile', 'Enter a valid mobile number.');
        }
        $input['full_name'] = preg_replace('/\s+/u', ' ', $input['full_name']);
        $identity = hash('sha256', mb_strtolower($input['full_name']).'|'.$input['mobile']);
        $record = Customer::resolveConnection()->transaction(function () use ($user, $input, $identity, $customer): Customer {
            $this->lockSalon($user);
            $scope = Customer::where('salon_id', $user->salon_id);
            $record = $customer === null ? new Customer : (clone $scope)->findOrFail($customer);
            if ($scope->whereKeyNot($record->id ?? 0)->where('identity_key', $identity)->exists()) {
                $this->invalid('mobile', 'This customer name and mobile number already exist.');
            }
            $record->fill($input + ['salon_id' => $user->salon_id, 'identity_key' => $identity])->save();
            $record->makeHidden('identity_key');

            return $record;
        });

        return response()->json([
            'data' => $record,
        ], $customer === null ? 201 : 200);
    }

    // Booking availability and appointment actions.
    public function availableStaff(Request $request): JsonResponse
    {
        $user = $this->staff($request);
        $input = $request->validate($this->serviceRules() + [
            'starts_at' => ['required', 'date_format:Y-m-d\TH:i'],
            'appointment_id' => ['nullable', 'integer', 'min:1'],
        ]);
        $ignore = isset($input['appointment_id']) ? $this->appointments($user)->findOrFail($input['appointment_id'])->id : null;
        $start = Carbon::parse($input['starts_at'], $this->timezone($user));
        $end = $start->copy()->addMinutes($this->services($user, $input['service_ids'])->sum('duration_minutes'));
        return response()->json(['data' => $this->scheduledStaff($user, $start, $end, $ignore)]);
    }

    private function scheduledStaff(User $user, Carbon $start, Carbon $end, ?int $ignore): Collection
    {
        $scheduled = Shift::query()->select('employee_id')->where('business_date', $start->toDateString())
            ->where('is_day_off', false);

        return Employee::where('salon_id', $user->salon_id)->where('branch_id', $user->branch_id)
            ->where('active', true)->where('role', '!=', 'receptionist')->whereIn('id', $scheduled)
            ->orderBy('name')->orderBy('id')->get(['id', 'name', 'role'])
            ->filter(fn (Employee $employee) => $this->slotAvailable($user, $employee->id, $start, $end, $ignore))
            ->values();
    }

    public function appointmentForm(Request $request, int $appointment): JsonResponse
    {
        $user = $this->staff($request);
        $record = $this->appointments($user)->findOrFail($appointment);

        return response()->json([
            'data' => $record->toArray() + [
                'customer' => Customer::where('salon_id', $user->salon_id)->findOrFail($record->customer_id, ['id', 'full_name', 'mobile']),
                'services' => AppointmentService::where('appointment_id', $record->id)->orderBy('id')->get(),
            ],
        ]);
    }

    public function saveAppointment(Request $request, ?int $appointment = null): JsonResponse
    {
        $user = $this->staff($request);
        $input = $request->validate($this->serviceRules() + [
            'customer_id' => ['required', 'integer'],
            'employee_id' => ['required', 'integer'],
            'starts_at' => ['required', 'date_format:Y-m-d\TH:i'],
            'chair_id' => ['sometimes', 'required', 'integer', 'min:1'],
        ]);
        $record = Appointment::resolveConnection()->transaction(function () use ($user, $input, $appointment): Appointment {
            $this->lockSalon($user);
            $record = $appointment === null ? new Appointment : $this->appointments($user)->findOrFail($appointment);
            abort_if($record->exists && $record->status !== 'confirmed', 409, 'Only confirmed appointments can be edited.');
            $customer = $this->customer($user, $input['customer_id']);
            $employee = $this->employee($user, $input['employee_id']);
            $services = $this->services($user, $input['service_ids']);
            $starts = Carbon::parse($input['starts_at'], $this->timezone($user));
            $ends = $starts->copy()->addMinutes($services->sum('duration_minutes'));
            if (! $this->slotAvailable($user, $employee->id, $starts, $ends, $appointment)) {
                $this->invalid('starts_at', 'The selected staff member is unavailable during this appointment.');
            }
            $chairId = $input['chair_id'] ?? $record->chair_id;
            if ($chairId !== null) {
                $chairId = $this->activeChair($user, $chairId)->id;
                if (! $this->chairAvailable($user, $chairId, $starts, $ends, $appointment)) {
                    $this->invalid('chair_id', 'The selected chair is already booked for this time.');
                }
            }
            // A rescheduled appointment needs a new reminder for its new time.
            if ($record->exists && $record->starts_at !== $starts->toDateTimeString()) {
                $record->forceFill(['reminder_outcome' => 'pending', 'reminded_at' => null, 'reminded_by_user_id' => null]);
            }
            $record->fill([
                'branch_id' => $user->branch_id, 'customer_id' => $customer->id, 'employee_id' => $employee->id,
                'chair_id' => $chairId, 'starts_at' => $starts->toDateTimeString(), 'ends_at' => $ends->toDateTimeString(),
            ]);
            if (! $record->exists) {
                $record->created_by_user_id = $user->id;
            }
            $record->save();
            AppointmentService::where('appointment_id', $record->id)->delete();
            foreach ($services as $service) {
                AppointmentService::create([
                    'appointment_id' => $record->id, 'service_id' => $service->id,
                    'name' => $service->name, 'price' => $service->base_price, 'duration_minutes' => $service->duration_minutes,
                ]);
            }

            return $record->refresh();
        });

        return response()->json([
            'data' => $record,
        ], $appointment === null ? 201 : 200);
    }

    public function updateReminder(Request $request, int $appointment): JsonResponse
    {
        $user = $this->staff($request);
        $input = $request->validate(['outcome' => ['required', 'in:contacted,no_response']]);
        $record = Appointment::resolveConnection()->transaction(function () use ($user, $appointment, $input): Appointment {
            $this->lockSalon($user);
            $record = $this->appointments($user)->findOrFail($appointment);
            abort_unless($record->status === 'confirmed', 409, 'Only confirmed appointments accept reminder outcomes.');
            $record->forceFill([
                'reminder_outcome' => $input['outcome'], 'reminded_at' => now(), 'reminded_by_user_id' => $user->id,
            ])->save();

            return $record;
        });

        return response()->json([
            'data' => $record,
        ]);
    }

    public function cancelAppointment(Request $request, int $appointment): JsonResponse
    {
        $user = $this->staff($request);
        $record = Appointment::resolveConnection()->transaction(function () use ($user, $appointment): Appointment {
            $this->lockSalon($user);
            $record = $this->appointments($user)->findOrFail($appointment);
            abort_unless($record->status === 'confirmed', 409, 'Only appointments awaiting check-in can be cancelled.');
            $record->update(['status' => 'cancelled']);

            return $record;
        });

        return response()->json([
            'data' => $record,
        ]);
    }

    // Check-in, walk-ins, and chair assignment.
    public function checkIn(Request $request, int $appointment): JsonResponse
    {
        $user = $this->staff($request);
        $visit = Visit::resolveConnection()->transaction(function () use ($user, $appointment): Visit {
            $this->lockSalon($user);
            $record = $this->appointments($user)->findOrFail($appointment);
            $existing = Visit::where('appointment_id', $record->id)->first();
            if ($existing) {
                return $existing;
            }
            abort_unless($record->status === 'confirmed', 409, 'This appointment cannot be checked in.');
            $visit = $this->createVisit($user, $record->customer_id, $record->id);
            $record->update(['status' => 'checked_in']);

            return $visit;
        });

        return response()->json([
            'data' => $visit,
        ], 201);
    }

    public function walkIn(Request $request): JsonResponse
    {
        $user = $this->staff($request);
        $input = $request->validate(['customer_id' => ['required', 'integer']]);
        $visit = Visit::resolveConnection()->transaction(function () use ($user, $input): Visit {
            $this->lockSalon($user);

            return $this->createVisit($user, $this->customer($user, $input['customer_id'])->id);
        });

        return response()->json([
            'data' => $visit,
        ], 201);
    }

    public function assignmentOptions(Request $request): JsonResponse
    {
        $user = $this->staff($request);
        $input = $request->validate($this->serviceRules() + [
            'visit_id' => ['nullable', 'integer', 'min:1'],
        ]);
        $visit = isset($input['visit_id']) ? $this->visits($user)->findOrFail($input['visit_id']) : null;
        abort_if($visit && $visit->status !== 'waiting', 409, 'The selected visit is unavailable.');
        $appointmentId = $visit?->appointment_id;
        $booked = AppointmentService::where('appointment_id', $appointmentId)->get()->keyBy('service_id');
        $services = $this->services($user, $input['service_ids'], $booked->keys()->all());
        $duration = $services->sum(fn (Service $service) => $booked->get($service->id)?->duration_minutes ?? $service->duration_minutes);
        $start = now($this->timezone($user));
        $end = $start->copy()->addMinutes($duration);

        $occupied = $this->visits($user)->where('status', 'in_service')->whereNotNull('chair_id')->select('chair_id');
        $chairs = Chair::where('salon_id', $user->salon_id)->where('branch_id', $user->branch_id)
            ->where('active', true)->whereNotIn('id', $occupied)->orderBy('name')->get(['id', 'name'])
            ->filter(fn (Chair $chair) => $this->chairAvailable($user, $chair->id, $start, $end, $appointmentId))
            ->values();
        $staff = $this->scheduledStaff($user, $start, $end, $appointmentId);
        $busyStaff = Ticket::where('status', 'open')->whereIn('employee_id', $staff->pluck('id'))->pluck('employee_id');
        $employees = $staff->whereNotIn('id', $busyStaff)->values();

        return response()->json(['data' => ['employees' => $employees, 'chairs' => $chairs]]);
    }

    public function assignService(Request $request): JsonResponse
    {
        $user = $this->staff($request);
        $input = $request->validate($this->serviceRules() + [
            'customer_id' => ['required', 'integer'],
            'employee_id' => ['required', 'integer'],
            'chair_id' => ['required', 'integer'],
            'visit_id' => ['nullable', 'integer'],
        ]);
        $result = Visit::resolveConnection()->transaction(function () use ($user, $input): array {
            $this->lockSalon($user);
            $customer = $this->customer($user, $input['customer_id']);
            $employee = $this->employee($user, $input['employee_id']);
            $visit = isset($input['visit_id']) ? $this->visits($user)->findOrFail($input['visit_id']) : $this->createVisit($user, $customer->id);
            $booked = AppointmentService::where('appointment_id', $visit->appointment_id)
                ->get()
                ->keyBy('service_id');
            $services = $this->services($user, $input['service_ids'], $booked->keys()->all())->load('inventory');
            $chair = $this->activeChair($user, $input['chair_id']);
            abort_unless($visit->status === 'waiting' && $visit->customer_id === $customer->id, 409, 'The selected visit is unavailable.');
            abort_if($this->visits($user)
                ->where('chair_id', $chair->id)
                ->where('status', 'in_service')
                ->exists(), 409, 'This chair is occupied.');
            abort_if(Ticket::where('employee_id', $employee->id)
                ->where('status', 'open')
                ->exists(), 409, 'This staff member has an open ticket.');
            $start = now($this->timezone($user));
            $duration = $services->sum(fn ($service) => $booked->get($service->id)?->duration_minutes ?? $service->duration_minutes);
            if (! $this->slotAvailable($user, $employee->id, $start, $start->copy()->addMinutes($duration), $visit->appointment_id)) {
                $this->invalid('employee_id', 'This staff member is unavailable for the selected services.');
            }
            if (! $this->chairAvailable($user, $chair->id, $start, $start->copy()->addMinutes($duration), $visit->appointment_id)) {
                $this->invalid('chair_id', 'This chair is reserved during the selected services.');
            }
            $visit->update(['chair_id' => $chair->id, 'status' => 'in_service', 'started_at' => $start->toDateTimeString()]);
            $ticket = Ticket::create(['visit_id' => $visit->id, 'employee_id' => $employee->id, 'status' => 'open']);
            $items = [];
            foreach ($services as $service) {
                $items[] = $this->ticketLine($ticket, $service, $booked->get($service->id));
            }

            return ['visit' => $visit, 'ticket' => $ticket, 'items' => $items, 'duration_minutes' => array_sum(array_column(array_map(fn ($item) => $item->toArray(), $items), 'duration_minutes'))];
        });

        return response()->json([
            'data' => $result,
        ], 201);
    }

    public function leftWithoutService(Request $request, int $visit): JsonResponse
    {
        $user = $this->staff($request);
        $record = Visit::resolveConnection()->transaction(function () use ($user, $visit): Visit {
            $this->lockSalon($user);
            $record = $this->visits($user)->findOrFail($visit);
            if ($record->status !== 'left_without_service') {
                abort_unless($record->status === 'waiting', 409, 'Only a waiting visit can be marked left without service.');
                $record->update(['status' => 'left_without_service']);
            }

            return $record;
        });

        return response()->json([
            'data' => $record,
        ]);
    }

    // Ticket lines and checkout.
    public function checkoutPreview(Request $request, int $ticket): JsonResponse
    {
        $user = $this->staff($request);
        $record = $this->ticket($user, $ticket);
        $items = TicketItem::where('ticket_id', $record->id)->orderBy('id')->get();

        return response()->json([
            'data' => [
                'ticket' => $record,
                'items' => $items,
                'total' => $this->total($items),
                'currency' => Salon::findOrFail($user->salon_id)->currency,
            ],
        ]);
    }

    public function checkout(Request $request, int $ticket): JsonResponse
    {
        $user = $this->staff($request);
        $input = $request->validate([
            'payment_method' => ['required', Rule::in(['cash', 'bank_transfer'])],
            'reference' => ['required_if:payment_method,bank_transfer', 'prohibited_if:payment_method,cash', 'nullable', 'string', 'max:120'],
        ]);
        $key = $request->header('Idempotency-Key');
        if ($key === null || ! preg_match('/^[A-Za-z0-9._:-]{1,100}$/D', $key)) {
            $this->invalid('idempotency_key', 'Provide a valid Idempotency-Key header.');
        }
        $invoice = Invoice::resolveConnection()->transaction(function () use ($user, $ticket, $input, $key): Invoice {
            $this->lockSalon($user);
            $record = $this->ticket($user, $ticket, true);
            $prior = Invoice::where('ticket_id', $record->id)->first();
            if ($prior) {
                abort_unless($prior->idempotency_key === $key && $prior->payment_method === $input['payment_method']
                    && $prior->reference === ($input['reference'] ?? null), 409, 'This ticket is already paid.');

                return $prior;
            }
            abort_unless($record->status === 'open', 409, 'The ticket is closed.');
            $visit = $this->visits($user)->findOrFail($record->visit_id);
            $businessDate = today($this->timezone($user))->toDateString();
            DailyClosing::ensureDayOpen($user->branch_id, $businessDate);
            $items = TicketItem::where('ticket_id', $record->id)->get();
            abort_if($items->isEmpty(), 409, 'The ticket has no items.');
            $amount = $this->total($items);
            abort_if(strlen(explode('.', $amount)[0]) > 10, 422, 'The ticket total exceeds the supported amount.');
            $this->consumeStock($user, $items);
            $invoice = Invoice::create([
                'ticket_id' => $record->id, 'actor_id' => $user->id, 'amount' => $amount,
                'currency' => Salon::findOrFail($user->salon_id)->currency,
                'payment_method' => $input['payment_method'], 'reference' => $input['reference'] ?? null,
                'idempotency_key' => $key, 'business_date' => $businessDate,
            ]);
            TicketItem::where('ticket_id', $record->id)->whereNotNull('service_id')
                ->whereNull('completed_at')->update(['completed_at' => now()]);
            $record->update(['status' => 'paid']);
            $visit->update(['status' => 'completed']);
            if ($visit->appointment_id !== null) {
                $this->appointments($user)->whereKey($visit->appointment_id)->update(['status' => 'completed']);
            }

            return $invoice;
        });

        return response()->json([
            'data' => $invoice->makeHidden('idempotency_key'),
        ], 201);
    }

    // Price and inventory snapshots.
    private function ticketLine(Ticket $ticket, Service $service, ?AppointmentService $booked = null): TicketItem
    {
        return TicketItem::create([
            'ticket_id' => $ticket->id, 'service_id' => $service->id,
            'name' => $booked?->name ?? $service->name,
            'unit_price' => $booked?->price ?? $service->base_price,
            'duration_minutes' => $booked?->duration_minutes ?? $service->duration_minutes,
            'quantity' => 1,
            'inventory_snapshot' => $service->inventory->map(fn ($item) => ['product_id' => $item->id, 'quantity' => (string) $item->pivot->quantity])->all(),
        ]);
    }

    /** Deduct stock using the quantities captured on ticket lines. */
    private function consumeStock(User $user, Collection $items): void
    {
        $needed = [];
        foreach ($items as $item) {
            $usage = $item->product_id === null ? ($item->inventory_snapshot ?? []) : [['product_id' => $item->product_id, 'quantity' => '1']];
            foreach ($usage as $line) {
                $id = $line['product_id'];
                $needed[$id] = ($needed[$id] ?? 0) + $item->quantity * $this->scaled($line['quantity'], 3);
            }
        }
        ksort($needed);
        foreach ($needed as $product => $quantity) {
            Product::where('salon_id', $user->salon_id)->lockForUpdate()->findOrFail($product);
            $balance = StockBalance::where('product_id', $product)
                ->where('branch_id', $user->branch_id)
                ->lockForUpdate()
                ->first();
            $available = $balance ? $this->scaled($balance->on_hand_quantity, 3) : 0;
            abort_if($available < $quantity || $balance?->weighted_avg_unit_cost === null, 409, 'There is insufficient stock for this ticket.');
            $remaining = $this->decimal($available - $quantity, 3);
            $balance->update(['on_hand_quantity' => $remaining]);
            StockMovement::create([
                'product_id' => $product, 'branch_id' => $user->branch_id, 'actor_id' => $user->id, 'kind' => 'checkout',
                'quantity' => '-'.$this->decimal($quantity, 3), 'on_hand_quantity' => $remaining, 'unit_cost' => $balance->weighted_avg_unit_cost,
                'balance_unit_cost' => $balance->weighted_avg_unit_cost,
                'reason' => 'Ticket '.$items->first()->ticket_id,
            ]);
        }
    }

    private function total(Collection $items): string
    {
        return $this->decimal($items->sum(fn ($item) => $this->scaled($item->unit_price, 2) * $item->quantity), 2);
    }

    private function scaled(string $number, int $places): int
    {
        [$whole, $fraction] = array_pad(explode('.', $number, 2), 2, '');

        return (int) ($whole.str_pad($fraction, $places, '0'));
    }

    private function decimal(int $number, int $places): string
    {
        $digits = str_pad((string) $number, $places + 1, '0', STR_PAD_LEFT);

        return substr($digits, 0, -$places).'.'.substr($digits, -$places);
    }

    /** Check business hours, staff availability, closures, and overlapping bookings. */
    private function activeChair(User $user, int $id): Chair
    {
        return Chair::where('salon_id', $user->salon_id)->where('branch_id', $user->branch_id)
            ->where('active', true)->findOrFail($id);
    }

    private function chairAvailable(User $user, int $chair, Carbon $start, Carbon $end, ?int $ignore): bool
    {
        return ! $this->appointments($user)
            ->where('chair_id', $chair)
            ->whereIn('status', ['confirmed', 'checked_in'])
            ->whereKeyNot($ignore ?? 0)
            ->where('starts_at', '<', $end->toDateTimeString())
            ->where('ends_at', '>', $start->toDateTimeString())
            ->exists();
    }

    private function slotAvailable(User $user, int $employee, Carbon $start, Carbon $end, ?int $ignore): bool
    {
        if (! $start->isSameDay($end) || $start->lt(now($start->timezone)->startOfMinute())) {
            return false;
        }
        $date = $start->toDateString();
        $opens = OpeningHour::where('salon_id', $user->salon_id)->where('weekday', $start->isoWeekday())->first();
        $shift = Shift::where('employee_id', $employee)->where('business_date', $date)->first();
        $from = $start->format('H:i');
        $to = $end->format('H:i');
        if (($opens && ($opens->is_closed || $from < substr($opens->opens_at, 0, 5) || $to > substr($opens->closes_at, 0, 5)))
            || ($shift && ($shift->is_day_off || $from < substr($shift->start_time, 0, 5) || $to > substr($shift->end_time, 0, 5)))) {
            return false;
        }
        $closures = Closure::where('salon_id', $user->salon_id)->where(fn ($q) => $q->where('closure_date', $date)
            ->orWhere(fn ($q) => $q->where('repeats_yearly', true)->where('closure_date', '<=', $date)
                ->whereMonth('closure_date', $start->month)->whereDay('closure_date', $start->day)))->get();
        foreach ($closures as $closure) {
            if ($closure->is_all_day || ($from < substr($closure->ends_at, 0, 5) && $to > substr($closure->starts_at, 0, 5))) {
                return false;
            }
        }

        return ! EmployeeLeave::where('employee_id', $employee)->where('status', 'approved')
            ->where('starts_at', '<', $end->toDateTimeString())
            ->where('ends_at', '>', $start->toDateTimeString())
            ->exists()
            && ! $this->appointments($user)
                ->where('employee_id', $employee)
                ->whereIn('status', ['confirmed', 'checked_in'])
                ->whereKeyNot($ignore ?? 0)
                ->where('starts_at', '<', $end->toDateTimeString())
                ->where('ends_at', '>', $start->toDateTimeString())
                ->exists();
    }

    private function createVisit(User $user, int $customer, ?int $appointment = null): Visit
    {
        $date = today($this->timezone($user))->toDateString();
        $existing = $this->visits($user)
            ->where('customer_id', $customer)
            ->whereIn('status', ['waiting', 'in_service'])
            ->exists();
        abort_if($existing, 409, 'This customer already has an active visit.');
        $queue = (int) $this->visits($user)->where('business_date', $date)->max('queue_number');

        return Visit::create([
            'branch_id' => $user->branch_id, 'customer_id' => $customer, 'appointment_id' => $appointment,
            'business_date' => $date, 'queue_number' => $queue + 1, 'status' => 'waiting', 'created_by_user_id' => $user->id,
        ]);
    }

    private function ticket(User $user, int $id, bool $lock = false): Ticket
    {
        $query = Ticket::whereIn('visit_id', $this->visits($user)->select('id'));

        return ($lock ? $query->lockForUpdate() : $query)->findOrFail($id);
    }

    // Salon and branch lookup helpers.
    private function serviceRules(): array
    {
        return ['service_ids' => ['required', 'array', 'list', 'min:1', 'max:50'], 'service_ids.*' => ['required', 'integer', 'distinct']];
    }

    private function services(User $user, array $ids, array $bookedIds = []): Collection
    {
        $services = Service::where('salon_id', $user->salon_id)->whereKey($ids)
            ->where(fn ($query) => $query->where('active', true)
                ->orWhereIn('id', $bookedIds))
            ->get()
            ->keyBy('id');
        if ($services->count() !== count($ids)) {
            $this->invalid('service_ids', 'Select services from this salon.');
        }

        return new Collection(array_map(fn ($id) => $services->get($id), $ids));
    }

    private function customer(User $user, int $id): Customer
    {
        return Customer::where('salon_id', $user->salon_id)->findOrFail($id);
    }

    private function employee(User $user, int $id): Employee
    {
        return Employee::where('salon_id', $user->salon_id)->where('branch_id', $user->branch_id)
            ->where('active', true)->where('role', '!=', 'receptionist')->findOrFail($id);
    }

    private function visits(User $user): Builder
    {
        return Visit::where('branch_id', $user->branch_id);
    }

    private function appointments(User $user): Builder
    {
        return Appointment::where('branch_id', $user->branch_id);
    }

    private function lockSalon(User $user): void
    {
        Salon::query()->lockForUpdate()->findOrFail($user->salon_id);
    }

    private function timezone(User $user): string
    {
        return Salon::findOrFail($user->salon_id)->timezone ?? config('app.timezone');
    }

    private function staff(Request $request): User
    {
        $user = $request->user();
        abort_unless(in_array($user->role, ['salon_admin', 'receptionist'], true)
            && Branch::where('salon_id', $user->salon_id)->whereKey($user->branch_id)->exists(), 403);

        return $user;
    }

    private function invalid(string $field, string $message): never
    {
        throw ValidationException::withMessages([$field => $message]);
    }
}
