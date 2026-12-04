<?php

namespace Database\Seeders;

use App\Http\ReadCache;
use App\Models\User;
use Faker\Factory;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use RuntimeException;

/** Adds 15 linked Faker workflows to the existing local demo branch. */
class SalonNineWorkflowSeeder extends SalonWorkflowDemoSeeder
{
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

            // The batch is transactional. Its last SKU is a marker for safe reruns.
            if (DB::table('products')->where('salon_id', 9)->where('sku', 'SALONOS-DEMO-EXTRA-15')->exists()) {
                return false;
            }

            $chairs = DB::table('chairs')->where('salon_id', 9)->where('branch_id', $branch->id)
                ->where('active', true)->orderBy('id')->pluck('id');
            if ($chairs->isEmpty()) {
                throw new RuntimeException('The demo branch needs an existing active chair.');
            }

            $firstClosing = DB::table('daily_closings')->where('branch_id', $branch->id)->orderBy('business_date')->first();
            $firstFloat = DB::table('opening_floats')->where('branch_id', $branch->id)->first();
            $timezone = $salon->timezone ?? config('app.timezone');
            $dates = array_filter([
                today($timezone)->toDateString(),
                $firstClosing?->business_date,
                $firstFloat?->business_date,
                DB::table('visits')->where('branch_id', $branch->id)->min('business_date'),
                DB::table('expenses')->where('branch_id', $branch->id)->min('expense_date'),
            ]);
            $firstDay = Carbon::parse(min($dates), $timezone)->subDays(15);
            $openingCash = (string) ($firstClosing?->opening_cash ?? $firstFloat?->opening_cash ?? 0);
            $faker = Factory::create('en_PK');

            for ($number = 1; $number <= 15; $number++) {
                $tag = sprintf('SALONOS-DEMO-EXTRA-%02d', $number);
                $this->seedBranch($owner, $faker, $number, $tag, $chairs[($number - 1) % $chairs->count()],
                    $firstDay->copy()->addDays($number - 1), $openingCash);
            }

            return true;
        });

        if ($inserted && ReadCache::enabled()) {
            // Seeder writes bypass the API middleware, so clear the salon's read cache here.
            ReadCache::invalidate('salon:9');
        }
    }
}
