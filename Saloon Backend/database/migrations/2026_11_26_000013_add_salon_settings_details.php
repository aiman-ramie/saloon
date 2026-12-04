<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('salons', function (Blueprint $table): void {
            $table->string('city', 120)->nullable();
            $table->string('country', 120)->nullable();
        });

        Schema::table('chairs', function (Blueprint $table): void {
            $table->text('description')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('chairs', function (Blueprint $table): void {
            $table->dropColumn('description');
        });

        Schema::table('salons', function (Blueprint $table): void {
            $table->dropColumn(['city', 'country']);
        });
    }
};
