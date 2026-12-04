<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('packages')
            ->whereIn('name', ['Basic', 'Professional', 'Enterprise'])
            ->whereNull('term_months')
            ->update(['term_months' => 12]);
    }

    public function down(): void
    {
        // Keep configured terms because existing salons may already use them.
    }
};
