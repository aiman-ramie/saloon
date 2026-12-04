<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\ServiceCategory;
use Faker\Factory;
use Faker\Generator;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use RuntimeException;

/** Seeds five workflow examples in one dedicated local demo branch. */
class SalonWorkflowDemoSeeder extends Seeder
{
    public function run(): void
    {
        if (! app()->environment('local')) {
            throw new RuntimeException('The workflow demo seeder is restricted to the local environment.');
        }

        $faker = Factory::create();
        DB::transaction(function () use ($faker): void {
            $this->call(SuperAdminDemoSeeder::class);
            $owner = User::where('email', SuperAdminDemoSeeder::LOCAL_OWNER_EMAIL)->firstOrFail();
            $salon = DB::table('salons')->where('id', $owner->salon_id)->lockForUpdate()->first();
            $branch = DB::table('branches')->where('id', $owner->branch_id)->where('salon_id', $owner->salon_id)->first();
            if ($owner->role !== 'salon_admin' || $branch === null || $salon?->name !== 'SalonOS Demo Salon') {
                throw new RuntimeException('The demo owner is not assigned to the dedicated demo salon.');
            }
            if (DB::table('products')->where('salon_id', $owner->salon_id)->where('sku', 'SALONOS-DEMO-05')->exists()) {
                return;
            }
            if (DB::table('visits')->where('branch_id', $branch->id)->exists()
                || DB::table('expenses')->where('branch_id', $branch->id)->exists()
                || DB::table('daily_closings')->where('branch_id', $branch->id)->exists()
                || DB::table('opening_floats')->where('branch_id', $branch->id)->exists()
                || DB::table('salary_payments')->join('employees', 'employees.id', '=', 'salary_payments.employee_id')
                    ->where('employees.branch_id', $branch->id)->exists()) {
                throw new RuntimeException('The demo branch already has activity. Existing records were preserved.');
            }

            for ($number = 1; $number <= 5; $number++) {
                $this->seedBranch($owner, $faker, $number, 'SALONOS-DEMO-0'.$number);
            }
        });
    }

    protected function seedBranch(
        User $owner, Generator $faker, int $number, string $tag,
        ?int $existingChair = null, ?Carbon $historicalDay = null, ?string $openingCash = null,
    ): array
    {
        $salon = DB::table('salons')->where('id', $owner->salon_id)->first();
        $timezone = $salon->timezone ?? config('app.timezone');
        $day = $historicalDay ?? today($timezone)->subDays(6 - $number);
        $date = $day->toDateString();
        $timestamp = $day->copy()->setTime(12, 0)->setTimezone(config('app.timezone'));
        $branch = ['branch_id' => $owner->branch_id];
        $actor = ['actor_id' => $owner->id];
        $tenant = ['salon_id' => $owner->salon_id];

        $chair = $existingChair ?? $this->insert('chairs', $tenant + $branch + ['name' => "Demo Chair {$number}", 'active' => true], $timestamp);
        for ($weekday = 1; $existingChair === null && $weekday <= 7; $weekday++) {
            $identity = $tenant + ['weekday' => $weekday];
            if (! DB::table('opening_hours')->where($identity)->exists()) {
                $this->insert('opening_hours', $identity + ['is_closed' => false, 'opens_at' => '09:00', 'closes_at' => '20:00'], $timestamp);
            }
        }
        $this->insert('closures', $tenant + [
            'name' => 'Demo staff training', 'closure_date' => $existingChair === null
                ? $day->copy()->addDays(14 + $number)->toDateString()
                : today($timezone)->addDays(30 + $number)->toDateString(),
            'is_all_day' => true, 'repeats_yearly' => false,
        ], $timestamp);

        $services = ['Haircut', 'Blow dry', 'Hair treatment', 'Manicure', 'Facial'];
        $serviceName = $services[($number - 1) % count($services)];
        if ($existingChair !== null) {
            $serviceName .= ' '.$faker->randomElement(['Classic', 'Signature', 'Express'])." {$number}";
        }
        $price = 1000 + $number * 100;
        $categoryName = ['Hair', 'Hair', 'Hair', 'Nails', 'Skin'][($number - 1) % count($services)];
        $category = ServiceCategory::firstOrCreate($tenant + ['name_key' => strtolower($categoryName)], ['name' => $categoryName]);
        $service = $this->insert('services', $tenant + [
            'name' => "Demo {$serviceName}", 'base_price' => $price, 'duration_minutes' => 30, 'active' => true,
            'category' => $category->name,
        ], $timestamp);
        $product = $this->insert('products', $tenant + [
            'name' => "Demo {$serviceName} supplies", 'sku' => $tag, 'unit' => 'Pack',
            'sale_price' => 450 + $number * 50,
            // Include both healthy stock and low-stock alerts in the extended demo.
            'minimum_stock_level' => str_starts_with($tag, 'SALONOS-DEMO-WORKFLOW-') && $number % 2 === 0 ? $number + 5 : 5,
        ], $timestamp);
        DB::table('service_inventory')->insert(['service_id' => $service, 'product_id' => $product, 'quantity' => 1]);
        $stock = $branch + ['product_id' => $product];
        $unitCost = 100 + $number * 10;
        $quantity = 5 + $number;
        $this->insert('stock_movements', $stock + $actor + [
            'kind' => 'receipt', 'quantity' => $quantity, 'on_hand_quantity' => $quantity, 'unit_cost' => $unitCost,
            'balance_unit_cost' => $unitCost, 'grn_reference' => $tag, 'receipt_date' => $date,
        ], $timestamp->copy()->subHours(2));
        $this->insert('stock_movements', $stock + $actor + [
            'kind' => 'correction', 'quantity' => -1, 'on_hand_quantity' => --$quantity,
            'unit_cost' => $unitCost, 'balance_unit_cost' => $unitCost, 'reason' => 'Demo stock count correction',
        ], $timestamp->copy()->subHour());

        $employee = $this->insert('employees', $tenant + $branch + [
            'name' => $faker->name(), 'phone' => '03'.$faker->numerify('#########'), 'role' => 'stylist', 'active' => true,
        ], $timestamp);
        $staff = ['employee_id' => $employee];
        $salary = 40000 + $number * 1000;
        $rate = $this->insert('salary_rates', $staff + $actor + [
            'amount' => $salary, 'effective_date' => $day->copy()->startOfMonth()->toDateString(),
        ], $timestamp);
        $this->insert('shifts', $staff + ['business_date' => $date, 'start_time' => '09:00', 'end_time' => '18:00', 'is_day_off' => false], $timestamp);
        $this->insert('attendance', $staff + ['business_date' => $date, 'status' => $number % 2 ? 'present' : 'late'], $timestamp);
        $this->insert('employee_leaves', $staff + [
            'starts_at' => $day->copy()->addDays(7)->setTime(9, 0)->toDateTimeString(),
            'ends_at' => $day->copy()->addDays(7)->setTime(12, 0)->toDateTimeString(),
            'reason' => 'Demo time off', 'status' => $number % 2 ? 'pending' : 'approved',
        ], $timestamp);
        $this->insert('salary_payments', $staff + $actor + [
            'salary_rate_id' => $rate, 'salary_month' => $day->format('Y-m'), 'amount' => $salary,
            'payment_method' => 'bank_transfer', 'drawer_cash' => false, 'reference' => $tag, 'paid_at' => $timestamp,
        ], $timestamp);

        $name = $faker->name();
        $mobile = '03'.$faker->numerify('#########');
        $customer = $this->insert('customers', $tenant + [
            'full_name' => $name, 'mobile' => $mobile,
            'identity_key' => hash('sha256', mb_strtolower($name).'|'.$mobile), 'notes' => 'Demo customer '.$tag,
        ], $timestamp);
        $booking = $branch + $staff + ['customer_id' => $customer, 'created_by_user_id' => $owner->id];
        $snapshot = ['service_id' => $service, 'name' => "Demo {$serviceName}", 'price' => $price, 'duration_minutes' => 30];
        $appointment = $this->insert('appointments', $booking + [
            'starts_at' => "$date 11:30:00", 'ends_at' => "$date 12:00:00", 'status' => 'completed',
        ] + ($existingChair === null ? [] : ['chair_id' => $chair]), $timestamp->copy()->subHour());
        $this->insert('appointment_services', ['appointment_id' => $appointment] + $snapshot, $timestamp->copy()->subHour());
        if ($existingChair === null) {
            $today = today($timezone)->toDateString();
            $tomorrow = today($timezone)->addDay()->toDateString();
            foreach ([$today, $tomorrow] as $scheduledDate) {
                $this->insert('shifts', $staff + ['business_date' => $scheduledDate,
                    'start_time' => '09:00', 'end_time' => '18:00', 'is_day_off' => false], $timestamp);
            }
            $upcoming = $this->insert('appointments', $booking + [
                'chair_id' => $chair, 'starts_at' => "$tomorrow 11:30:00", 'ends_at' => "$tomorrow 12:00:00", 'status' => 'confirmed',
            ], $timestamp);
            $this->insert('appointment_services', ['appointment_id' => $upcoming] + $snapshot, $timestamp);
        }
        $visit = $this->insert('visits', $branch + [
            'customer_id' => $customer, 'appointment_id' => $appointment, 'chair_id' => $chair,
            'business_date' => $date, 'queue_number' => 1, 'status' => 'completed', 'started_at' => "$date 11:30:00", 'created_by_user_id' => $owner->id,
        ], $timestamp->copy()->subMinutes(30));
        $ticket = $this->insert('tickets', $staff + ['visit_id' => $visit, 'status' => 'paid'], $timestamp->copy()->subMinutes(30));
        $this->insert('ticket_items', [
            'ticket_id' => $ticket, 'service_id' => $service, 'name' => $snapshot['name'], 'unit_price' => $price,
            'duration_minutes' => 30, 'quantity' => 1, 'completed_at' => $timestamp,
            'inventory_snapshot' => json_encode([['product_id' => $product, 'quantity' => '1.000']], JSON_THROW_ON_ERROR),
        ], $timestamp);
        $this->insert('stock_movements', $stock + $actor + [
            'kind' => 'checkout', 'quantity' => -1, 'on_hand_quantity' => --$quantity,
            'unit_cost' => $unitCost, 'balance_unit_cost' => $unitCost, 'reason' => "Ticket {$ticket}",
        ], $timestamp);
        $this->insert('stock_balances', $stock + ['on_hand_quantity' => $quantity, 'weighted_avg_unit_cost' => $unitCost], $timestamp);

        $this->seedFinance($owner, $ticket, $price, $date, $timestamp, $tag, $openingCash);

        return ['customer_id' => $customer, 'employee_id' => $employee, 'service' => $snapshot];
    }

    private function seedFinance(User $owner, int $ticket, int $price, string $date, Carbon $timestamp, string $tag, ?string $openingCash): void
    {
        $branch = ['branch_id' => $owner->branch_id];
        $actor = ['actor_id' => $owner->id];
        // Supplemental history uses bank transfer so existing cash drawer totals stay intact.
        $paymentMethod = $openingCash === null ? 'cash' : 'bank_transfer';
        $invoice = $this->insert('invoices', $actor + [
            'ticket_id' => $ticket, 'amount' => $price, 'currency' => 'PKR', 'payment_method' => $paymentMethod,
            'business_date' => $date, 'idempotency_key' => $tag,
        ], $timestamp);
        $refund = 100;
        $this->insert('refunds', $actor + [
            'invoice_id' => $invoice, 'business_date' => $date, 'amount' => $refund,
            'reason' => 'Demo service adjustment', 'idempotency_key' => $tag,
        ], $timestamp->copy()->addMinutes(15));
        $expense = 275;
        $entry = $this->insert('expenses', $branch + $actor + [
            'expense_date' => $date, 'category' => 'laundry', 'title' => 'Demo linen laundry',
            'amount' => $expense, 'payment_method' => $paymentMethod, 'status' => 'finalized',
        ], $timestamp);
        $this->insert('expense_corrections', $actor + [
            'expense_id' => $entry, 'old_amount' => 250, 'new_amount' => $expense, 'reason' => 'Demo corrected receipt',
        ], $timestamp->copy()->addMinutes(15));
        $previous = DB::table('daily_closings')->where($branch)->orderByDesc('business_date')->first();
        $float = $openingCash ?? $previous?->counted_cash ?? 1000;
        if ($previous === null && $openingCash === null) {
            $this->insert('opening_floats', $branch + $actor + ['business_date' => $date, 'opening_cash' => $float], $timestamp->copy()->subHours(3));
        }
        $expected = $openingCash ?? ($float + $price - $refund - $expense);
        $this->insert('daily_closings', $branch + $actor + [
            'business_date' => $date, 'opening_cash' => $float, 'cash_payments' => $openingCash === null ? $price : 0,
            'cash_refunds' => $openingCash === null ? $refund : 0, 'cash_expenses' => $openingCash === null ? $expense : 0, 'cash_salary_payments' => 0,
            'expected_cash' => $expected, 'counted_cash' => $expected, 'variance' => 0,
        ], $timestamp->copy()->addHours(6));
    }

    protected function insert(string $table, array $data, Carbon $timestamp): int
    {
        return DB::table($table)->insertGetId($data + ['created_at' => $timestamp, 'updated_at' => $timestamp]);
    }
}
