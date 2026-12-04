<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Expenses, corrections, opening floats, and daily closings. */
return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('expenses', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('branch_id')->constrained();
            $table->foreignId('actor_id')->constrained('users');
            $table->date('expense_date');
            $table->string('category', 60);
            $table->string('title', 160);
            $table->decimal('amount', 12, 2);
            $table->string('payment_method', 20);
            $table->string('status', 20)->default('draft');
            $table->index(['branch_id', 'expense_date', 'status']);
            $table->timestamps();
        });

        Schema::create('expense_corrections', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('expense_id')->constrained();
            $table->foreignId('actor_id')->constrained('users');
            $table->decimal('old_amount', 12, 2);
            $table->decimal('new_amount', 12, 2);
            $table->string('reason', 500);
            $table->timestamps();
        });

        Schema::create('opening_floats', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('branch_id')->unique()->constrained();
            $table->foreignId('actor_id')->constrained('users');
            $table->date('business_date');
            $table->decimal('opening_cash', 14, 2);
            $table->timestamps();
        });

        Schema::create('daily_closings', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('branch_id')->constrained();
            $table->foreignId('actor_id')->constrained('users');
            $table->date('business_date');
            $table->decimal('opening_cash', 14, 2);
            $table->decimal('cash_payments', 14, 2);
            $table->decimal('cash_expenses', 14, 2);
            $table->decimal('cash_salary_payments', 14, 2);
            $table->decimal('expected_cash', 14, 2);
            $table->decimal('counted_cash', 14, 2);
            $table->decimal('variance', 14, 2);
            $table->string('closing_notes', 1000)->nullable();
            $table->unique(['branch_id', 'business_date']);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('daily_closings');
        Schema::dropIfExists('opening_floats');
        Schema::dropIfExists('expense_corrections');
        Schema::dropIfExists('expenses');
    }
};
