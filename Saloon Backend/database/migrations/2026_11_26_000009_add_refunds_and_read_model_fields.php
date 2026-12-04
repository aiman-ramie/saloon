<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Preserve refunded amounts separately from the original invoice and closing records.
return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('refunds', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('invoice_id')->constrained();
            $table->foreignId('actor_id')->constrained('users');
            $table->date('business_date');
            $table->decimal('amount', 12, 2);
            $table->string('reason', 500);
            $table->string('idempotency_key', 100);
            $table->unique(['invoice_id', 'idempotency_key']);
            $table->index('business_date');
            $table->timestamps();
        });
        Schema::table('daily_closings', function (Blueprint $table): void {
            $table->decimal('cash_refunds', 14, 2)->default(0);
        });
        Schema::table('employees', function (Blueprint $table): void {
            $table->boolean('active')->default(true);
        });
        Schema::table('services', function (Blueprint $table): void {
            $table->boolean('active')->default(true);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('services', function (Blueprint $table): void {
            $table->dropColumn('active');
        });
        Schema::table('employees', function (Blueprint $table): void {
            $table->dropColumn('active');
        });
        Schema::table('daily_closings', function (Blueprint $table): void {
            $table->dropColumn('cash_refunds');
        });
        Schema::dropIfExists('refunds');
    }
};
