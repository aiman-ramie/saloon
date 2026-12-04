<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Employees, salary rates, shifts, attendance, leave, and payouts. */
return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('employees', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('salon_id')->constrained();
            $table->unsignedBigInteger('branch_id');
            $table->foreign(['salon_id', 'branch_id'])->references(['salon_id', 'id'])->on('branches');
            $table->foreignId('user_id')->nullable()->unique()->constrained();
            $table->string('name', 120);
            $table->string('phone', 30);
            $table->string('role', 40);
            $table->timestamps();
        });

        Schema::create('salary_rates', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('employee_id')->constrained();
            $table->decimal('amount', 12, 2);
            $table->date('effective_date');
            $table->foreignId('actor_id')->constrained('users');
            $table->unique(['employee_id', 'effective_date']);
            $table->timestamps();
        });

        Schema::create('shifts', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('employee_id')->constrained();
            $table->date('business_date');
            $table->time('start_time')->nullable();
            $table->time('end_time')->nullable();
            $table->boolean('is_day_off');
            $table->unique(['employee_id', 'business_date']);
            $table->timestamps();
        });

        Schema::create('attendance', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('employee_id')->constrained();
            $table->date('business_date');
            $table->string('status', 20);
            $table->string('notes', 500)->nullable();
            $table->unique(['employee_id', 'business_date']);
            $table->timestamps();
        });

        Schema::create('employee_leaves', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('employee_id')->constrained();
            $table->dateTime('starts_at');
            $table->dateTime('ends_at');
            $table->string('reason', 500)->nullable();
            $table->string('status', 20)->default('pending');
            $table->index(['employee_id', 'starts_at']);
            $table->timestamps();
        });

        Schema::create('salary_payments', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('employee_id')->constrained();
            $table->foreignId('salary_rate_id')->constrained();
            $table->char('salary_month', 7);
            $table->decimal('amount', 12, 2);
            $table->string('payment_method', 20);
            $table->boolean('drawer_cash');
            $table->string('reference', 120)->nullable();
            $table->foreignId('actor_id')->constrained('users');
            $table->timestamp('paid_at');
            $table->unique(['employee_id', 'salary_month']);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('salary_payments');
        Schema::dropIfExists('employee_leaves');
        Schema::dropIfExists('attendance');
        Schema::dropIfExists('shifts');
        Schema::dropIfExists('salary_rates');
        Schema::dropIfExists('employees');
    }
};
