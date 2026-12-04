<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Salon profile fields, chairs, hours, and closures. */
return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('salons', function (Blueprint $table): void {
            $table->string('phone', 30)->nullable();
            $table->string('address', 500)->nullable();
            $table->string('timezone', 64)->nullable();
            $table->string('logo_path')->nullable();
        });

        Schema::create('chairs', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('salon_id')->constrained();
            $table->unsignedBigInteger('branch_id');
            $table->foreign(['salon_id', 'branch_id'])->references(['salon_id', 'id'])->on('branches');
            $table->string('name', 120);
            $table->boolean('active')->default(true);
            $table->unique(['branch_id', 'name']);
            $table->timestamps();
        });

        Schema::create('opening_hours', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('salon_id')->constrained();
            $table->unsignedTinyInteger('weekday');
            $table->boolean('is_closed');
            $table->time('opens_at')->nullable();
            $table->time('closes_at')->nullable();
            $table->unique(['salon_id', 'weekday']);
            $table->timestamps();
        });

        Schema::create('closures', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('salon_id')->constrained();
            $table->string('name', 120);
            $table->date('closure_date');
            $table->boolean('is_all_day');
            $table->time('starts_at')->nullable();
            $table->time('ends_at')->nullable();
            $table->boolean('repeats_yearly');
            $table->index(['salon_id', 'closure_date']);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('closures');
        Schema::dropIfExists('opening_hours');
        Schema::dropIfExists('chairs');
        Schema::table('salons', function (Blueprint $table): void {
            $table->dropColumn(['phone', 'address', 'timezone', 'logo_path']);
        });
    }
};
