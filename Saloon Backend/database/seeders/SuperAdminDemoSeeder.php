<?php

namespace Database\Seeders;

use App\Models\User;
use Faker\Factory;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use RuntimeException;

/** Seeds five linked Faker salons without replacing existing data. */
class SuperAdminDemoSeeder extends Seeder
{
    public const LOCAL_PLATFORM_EMAIL = 'demo-super-admin@salonos.test';

    public const LOCAL_OWNER_EMAIL = 'demo-salon-admin@salonos.test';

    public function run(): void
    {
        if (! app()->environment('local', 'testing')) {
            throw new RuntimeException('Demo data is restricted to local and testing environments.');
        }

        if (app()->environment('local')) {
            $this->registerLocalSalon();
            return;
        }

        $faker = Factory::create();

        DB::transaction(function () use ($faker): void {
            $actor = User::firstOrNew(['email' => 'platform-admin@salonos.test']);
            if (! $actor->exists) {
                $actor->forceFill([
                    'name' => 'Demo Platform Admin',
                    'role' => 'super_admin',
                    'password' => Str::random(40),
                ])->save();
            }

            if ($actor->role !== 'super_admin' || $actor->salon_id !== null) {
                throw new RuntimeException('The demo platform email is already assigned to another account.');
            }

            $packages = DB::table('packages')->orderBy('id')->get();
            $now = now();

            for ($number = 1; $number <= 5; $number++) {
                $email = "salon-owner-{$number}@salonos.test";
                if (User::where('email', $email)->exists()) {
                    continue;
                }

                $package = $packages[($number - 1) % $packages->count()];
                $salonId = DB::table('salons')->insertGetId([
                    'name' => $faker->lastName().' Salon',
                    'currency' => 'PKR',
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
                $branchId = DB::table('branches')->insertGetId([
                    'salon_id' => $salonId,
                    'name' => 'Main Branch',
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);

                (new User)->forceFill([
                    'name' => $faker->name(),
                    'email' => $email,
                    'phone' => '03'.$faker->numerify('#########'),
                    'password' => Str::random(40),
                    'role' => 'salon_admin',
                    'salon_id' => $salonId,
                    'branch_id' => $branchId,
                ])->save();

                DB::table('subscriptions')->insert([
                    'salon_id' => $salonId,
                    'package_id' => $package->id,
                    'created_by_user_id' => $actor->id,
                    'starts_on' => $now->toDateString(),
                    'ends_before' => $now->copy()->addMonthsNoOverflow($package->term_months ?: 1)->toDateString(),
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }
        });
    }

    private function registerLocalSalon(): void
    {
        $faker = Factory::create('en_PK');
        DB::transaction(function () use ($faker): void {
            $platform = User::firstOrNew(['email' => self::LOCAL_PLATFORM_EMAIL]);
            if (! $platform->exists) {
                $platform->forceFill([
                    'name' => 'SalonOS Demo Super Admin', 'role' => 'super_admin',
                    'password' => 'SalonOS!Demo-Admin-7vQ4',
                ])->save();
            }
            if ($platform->role !== 'super_admin' || $platform->salon_id !== null) {
                throw new RuntimeException('The demo platform account is already in use.');
            }
            if (User::where('email', self::LOCAL_OWNER_EMAIL)->exists()) {
                return;
            }

            $package = DB::table('packages')->orderBy('id')->first();
            if ($package === null) {
                throw new RuntimeException('Run the package migrations before seeding the demo salon.');
            }
            $now = now();
            $salon = DB::table('salons')->insertGetId([
                'name' => 'SalonOS Demo Salon', 'currency' => 'PKR', 'timezone' => 'Asia/Karachi',
                'country' => 'Pakistan', 'city' => 'Lahore', 'phone' => '03005550100',
                'created_at' => $now, 'updated_at' => $now,
            ]);
            $branch = DB::table('branches')->insertGetId([
                'salon_id' => $salon, 'name' => 'Main Branch', 'created_at' => $now, 'updated_at' => $now,
            ]);
            (new User)->forceFill([
                'email' => self::LOCAL_OWNER_EMAIL, 'name' => $faker->name(), 'phone' => '03005550100',
                'password' => 'SalonOS!Demo-Owner-2xR8', 'role' => 'salon_admin',
                'salon_id' => $salon, 'branch_id' => $branch,
            ])->save();
            DB::table('subscriptions')->insert([
                'salon_id' => $salon, 'package_id' => $package->id, 'created_by_user_id' => $platform->id,
                'starts_on' => $now->toDateString(),
                'ends_before' => $now->copy()->addMonthsNoOverflow($package->term_months ?: 1)->toDateString(),
                'created_at' => $now, 'updated_at' => $now,
            ]);
        });
    }
}
