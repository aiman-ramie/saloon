<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

/** Registers fixture data for local development and testing. */
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        if (app()->environment('local')) {
            $this->call(SalonWorkflowDemoSeeder::class);
        } elseif (app()->environment('testing')) {
            $this->call(SuperAdminDemoSeeder::class);
        }
    }
}
