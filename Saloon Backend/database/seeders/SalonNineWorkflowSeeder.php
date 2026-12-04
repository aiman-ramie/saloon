<?php

namespace Database\Seeders;

use App\Http\ReadCache;
use App\Models\User;
use Faker\Factory;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use RuntimeException;

/** Adds a linked Faker dataset to the existing local demo branch. */
class SalonNineWorkflowSeeder extends SalonWorkflowDemoSeeder
{
    private const BATCH_SIZE = 20;

    public function run(): void
    {
        if (! app()->environment('local')) {
            throw new RuntimeException('The supplemental demo seeder is restricted to the local environment.');
        }

        $inserted = DB::transaction(function (): bool {
            $salon = DB::table('salons')->where('id', 9)->lockForUpdate()->first();
            if ($salon?->name !== 'SalonOS Demo Salon' || $salon->currency !== 'PKR') {
                throw new RuntimeException('Salon 9 must be the existing PKR SalonOS Demo Salon.');
            }

            $owner = User::where('email', SuperAdminDemoSeeder::LOCAL_OWNER_EMAIL)
                ->where('salon_id', 9)->where('role', 'salon_admin')->firstOrFail();
            $branch = DB::table('branches')->where('salon_id', 9)->where('id', $owner->branch_id)->first();
            if ($branch === null) {
                throw new RuntimeException('The demo owner needs a branch in salon 9.');
            }

            $chairs = DB::table('chairs')->where('salon_id', 9)->where('branch_id', $branch->id)
                ->where('active', true)->orderBy('id')->pluck('id');
            if ($chairs->isEmpty()) {
                throw new RuntimeException('The demo branch needs an existing active chair.');
            }
            $timezone = $salon->timezone ?? config('app.timezone');
            // The batch is transactional. Its last SKU is a marker for safe reruns.
            if (DB::table('products')->where('salon_id', 9)->where('sku', 'SALONOS-DEMO-WORKFLOW-20')->exists()) {
                $dashboardAdded = $this->seedDashboardAppointment($owner, $timezone);

                return $this->seedCurrentMonthSale($owner, $timezone, $chairs->all()) || $dashboardAdded;
            }

            $firstClosing = DB::table('daily_closings')->where('branch_id', $branch->id)->orderBy('business_date')->first();
            $firstFloat = DB::table('opening_floats')->where('branch_id', $branch->id)->first();
            $dates = array_filter([
                today($timezone)->toDateString(),
                $firstClosing?->business_date,
                $firstFloat?->business_date,
                DB::table('visits')->where('branch_id', $branch->id)->min('business_date'),
                DB::table('expenses')->where('branch_id', $branch->id)->min('expense_date'),
            ]);
            $firstDay = Carbon::parse(min($dates), $timezone)->subDays(self::BATCH_SIZE);
            $openingCash = (string) ($firstClosing?->opening_cash ?? $firstFloat?->opening_cash ?? 0);
            $faker = Factory::create('en_PK');

            $fixtures = [];
            for ($number = 1; $number <= self::BATCH_SIZE; $number++) {
                $tag = sprintf('SALONOS-DEMO-WORKFLOW-%02d', $number);
                $fixtures[] = $this->seedBranch($owner, $faker, $number + 15, $tag,
                    $chairs[($number - 1) % $chairs->count()], $firstDay->copy()->addDays($number - 1), $openingCash);
            }

            $this->seedFrontDesk($owner, $fixtures, $chairs->all(), $timezone);
            $this->seedDashboardAppointment($owner, $timezone);
            $this->seedCurrentMonthSale($owner, $timezone, $chairs->all());

            return true;
        });

        if ($inserted && ReadCache::enabled()) {
            // Seeder writes bypass the API middleware, so clear the salon's read cache here.
            ReadCache::invalidate('salon:9');
        }
    }

    private function seedCurrentMonthSale(User $owner, string $timezone, array $chairs): bool
    {
        $key = 'SALONOS-DEMO-WORKFLOW-CURRENT-SALE';
        if (DB::table('invoices')->where('actor_id', $owner->id)->where('idempotency_key', $key)->exists()) {
            return false;
        }

        $source = DB::table('invoices')->join('tickets', 'tickets.id', '=', 'invoices.ticket_id')
            ->join('visits', 'visits.id', '=', 'tickets.visit_id')
            ->join('ticket_items', 'ticket_items.ticket_id', '=', 'tickets.id')
            ->where('visits.branch_id', $owner->branch_id)->where('invoices.idempotency_key', 'SALONOS-DEMO-WORKFLOW-03')
            ->first(['visits.customer_id', 'tickets.employee_id', 'ticket_items.service_id', 'ticket_items.name',
                'ticket_items.unit_price', 'ticket_items.duration_minutes', 'ticket_items.inventory_snapshot']);
        if ($source === null) {
            return false;
        }

        $now = now($timezone);
        $branch = ['branch_id' => $owner->branch_id];
        $day = $now->copy()->startOfDay();
        for (; $day->isSameMonth($now); $day->subDay()) {
            $date = $day->toDateString();
            $schedule = DB::table('opening_hours')->where('salon_id', $owner->salon_id)->where('weekday', $day->isoWeekday())->first();
            if (! $schedule || $schedule->is_closed
                || DB::table('daily_closings')->where($branch)->where('business_date', $date)->exists()
                || DB::table('closures')->where('salon_id', $owner->salon_id)->where('closure_date', $date)->exists()
                || DB::table('visits')->where($branch)->where('business_date', $date)->whereIn('chair_id', $chairs)->exists()) {
                continue;
            }
            $start = $day->copy()->setTimeFromTimeString($schedule->opens_at);
            $end = $start->copy()->addMinutes($source->duration_minutes);
            if ($end->lte($now) && $end->format('H:i:s') <= $schedule->closes_at) {
                break;
            }
        }
        if (! $day->isSameMonth($now)) {
            return false;
        }

        $queue = (int) DB::table('visits')->where($branch)->where('business_date', $date)->max('queue_number');
        $visit = $this->insert('visits', $branch + [
            'customer_id' => $source->customer_id, 'chair_id' => $chairs[0], 'business_date' => $date,
            'queue_number' => $queue + 1, 'status' => 'completed', 'started_at' => $start->toDateTimeString(),
            'created_by_user_id' => $owner->id,
        ], $start);
        $ticket = $this->insert('tickets', ['visit_id' => $visit, 'employee_id' => $source->employee_id, 'status' => 'paid'], $start);
        // This demo sale is a service-only checkout. It does not consume additional inventory.
        $this->insert('ticket_items', ['ticket_id' => $ticket, 'service_id' => $source->service_id, 'name' => $source->name,
            'unit_price' => $source->unit_price, 'duration_minutes' => $source->duration_minutes,
            'quantity' => 1, 'completed_at' => $end, 'inventory_snapshot' => '[]',
        ], $end);
        $this->insert('invoices', ['ticket_id' => $ticket, 'actor_id' => $owner->id, 'amount' => $source->unit_price,
            'currency' => 'PKR', 'payment_method' => 'bank_transfer', 'reference' => $key,
            'business_date' => $date, 'idempotency_key' => $key,
        ], $end);

        return true;
    }

    private function seedDashboardAppointment(User $owner, string $timezone): bool
    {
        $now = now($timezone);
        $date = $now->toDateString();
        $branch = ['branch_id' => $owner->branch_id];
        $visit = DB::table('visits')->join('customers', 'customers.id', '=', 'visits.customer_id')
            ->where('visits.branch_id', $owner->branch_id)->where('visits.business_date', $date)
            ->where('customers.notes', 'Demo customer SALONOS-DEMO-WORKFLOW-02')
            ->where('visits.status', 'waiting')->whereNull('visits.appointment_id')
            ->first(['visits.id', 'visits.customer_id']);
        $schedule = DB::table('opening_hours')->where('salon_id', $owner->salon_id)->where('weekday', $now->isoWeekday())->first();
        if ($visit === null || ! $schedule || $schedule->is_closed
            || DB::table('closures')->where('salon_id', $owner->salon_id)->where('closure_date', $date)->exists()) {
            return false;
        }

        $booking = DB::table('appointments')->where($branch)->where('customer_id', $visit->customer_id)
            ->where('status', 'confirmed')->orderBy('starts_at')->first();
        if (! $booking) {
            return false;
        }
        $services = DB::table('appointment_services')->where('appointment_id', $booking->id)->get();
        $start = $now->copy()->setTimeFromTimeString($schedule->opens_at);
        $end = $start->copy()->addMinutes($services->sum('duration_minutes'));
        if ($services->isEmpty() || $start->gt($now) || $end->format('H:i:s') > $schedule->closes_at) {
            return false;
        }

        $shift = ['employee_id' => $booking->employee_id, 'business_date' => $date];
        if (! DB::table('shifts')->where($shift)->exists()) {
            $this->insert('shifts', $shift + [
                'start_time' => $schedule->opens_at, 'end_time' => $schedule->closes_at, 'is_day_off' => false,
            ], $now);
        }
        $id = $this->insert('appointments', $branch + [
            'customer_id' => $visit->customer_id, 'employee_id' => $booking->employee_id,
            'created_by_user_id' => $owner->id, 'starts_at' => $start->toDateTimeString(),
            'ends_at' => $end->toDateTimeString(), 'status' => 'checked_in',
        ], $now);
        foreach ($services as $service) {
            $this->insert('appointment_services', [
                'appointment_id' => $id, 'service_id' => $service->service_id, 'name' => $service->name,
                'price' => $service->price, 'duration_minutes' => $service->duration_minutes,
            ], $now);
        }
        DB::table('visits')->where('id', $visit->id)->update(['appointment_id' => $id]);

        return true;
    }

    private function seedFrontDesk(User $owner, array $fixtures, array $chairs, string $timezone): void
    {
        $now = now($timezone);
        $today = $now->toDateString();
        $branch = ['branch_id' => $owner->branch_id];
        $actor = ['created_by_user_id' => $owner->id];
        $queue = (int) DB::table('visits')->where($branch)->where('business_date', $today)->max('queue_number');
        $latest = DB::table('appointments')->where($branch)->whereIn('status', ['confirmed', 'checked_in'])->max('starts_at');
        $day = $latest && $latest > $now->toDateTimeString() ? Carbon::parse($latest, $timezone)->startOfDay() : $now->copy()->startOfDay();
        $hours = DB::table('opening_hours')->where('salon_id', $owner->salon_id)->get()->keyBy('weekday');
        $closures = DB::table('closures')->where('salon_id', $owner->salon_id)->get();

        foreach ($fixtures as $index => $fixture) {
            $customer = ['customer_id' => $fixture['customer_id']];
            $staff = ['employee_id' => $fixture['employee_id']];
            $this->insert('visits', $branch + $actor + $customer + [
                'business_date' => $today, 'queue_number' => ++$queue, 'status' => 'waiting',
            ], $now);

            // Reserve one future slot per day, after existing bookings and outside closure dates.
            for ($attempt = 0; $attempt < 366; $attempt++) {
                $day->addDay();
                $schedule = $hours->get($day->isoWeekday());
                if (! $schedule || $schedule->is_closed) {
                    continue;
                }
                $closed = $closures->contains(fn ($closure) => $closure->closure_date === $day->toDateString()
                    || ($closure->repeats_yearly && $closure->closure_date <= $day->toDateString()
                        && substr($closure->closure_date, 5) === $day->format('m-d')));
                $start = $day->copy()->setTimeFromTimeString($schedule->opens_at);
                $end = $start->copy()->addMinutes($fixture['service']['duration_minutes']);
                if (! $closed && $end->format('H:i:s') <= $schedule->closes_at) {
                    break;
                }
            }
            if ($attempt === 366) {
                throw new RuntimeException('No open appointment date was found for the demo branch.');
            }

            $this->insert('shifts', $staff + ['business_date' => $day->toDateString(),
                'start_time' => $schedule->opens_at, 'end_time' => $schedule->closes_at, 'is_day_off' => false,
            ], $now);
            $appointment = $this->insert('appointments', $branch + $actor + $customer + $staff + [
                'chair_id' => $chairs[$index % count($chairs)], 'starts_at' => $start->toDateTimeString(),
                'ends_at' => $end->toDateTimeString(), 'status' => 'confirmed',
            ], $now);
            $this->insert('appointment_services', ['appointment_id' => $appointment] + $fixture['service'], $now);
        }

        $occupied = DB::table('visits')->where($branch)->where('status', 'in_service')->pluck('chair_id')->all();
        $free = array_values(array_diff($chairs, $occupied));
        // Keep at least one chair free for testing new assignments.
        if (count($free) < 2) {
            return;
        }

        $fixture = $fixtures[0];
        $visit = DB::table('visits')->where($branch)->where('customer_id', $fixture['customer_id'])
            ->where('business_date', $today)->where('status', 'waiting')->first();
        $service = $fixture['service'];
        DB::table('visits')->where('id', $visit->id)->update([
            'chair_id' => $free[0], 'status' => 'in_service', 'started_at' => $now->toDateTimeString(),
        ]);
        $ticket = $this->insert('tickets', ['visit_id' => $visit->id, 'employee_id' => $fixture['employee_id'], 'status' => 'open'], $now);
        $inventory = DB::table('service_inventory')->where('service_id', $service['service_id'])->get(['product_id', 'quantity']);
        $this->insert('ticket_items', [
            'ticket_id' => $ticket, 'service_id' => $service['service_id'], 'name' => $service['name'],
            'unit_price' => $service['price'], 'duration_minutes' => $service['duration_minutes'],
            'quantity' => 1, 'inventory_snapshot' => $inventory->toJson(),
        ], $now);
    }
}
