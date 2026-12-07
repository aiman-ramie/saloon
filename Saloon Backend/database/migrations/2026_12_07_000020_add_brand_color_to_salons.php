<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('salons', function (Blueprint $table): void {
            $table->string('brand_color', 7)->default('#A78163');
        });
    }

    public function down(): void
    {
        Schema::table('salons', function (Blueprint $table): void {
            $table->dropColumn('brand_color');
        });
    }
};
