<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Customers, appointments, visits, tickets, and settled invoices. */
return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('customers', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('salon_id')->constrained();
            $table->string('full_name', 120);
            $table->string('mobile', 30);
            $table->string('gender', 40)->nullable();
            $table->text('notes')->nullable();
            $table->char('identity_key', 64);
            $table->unique(['salon_id', 'identity_key']);
            $table->timestamps();
        });

        Schema::create('appointments', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('branch_id')->constrained();
            $table->foreignId('customer_id')->constrained();
            $table->foreignId('employee_id')->constrained();
            $table->dateTime('starts_at');
            $table->dateTime('ends_at');
            $table->string('status', 30)->default('confirmed');
            $table->foreignId('created_by_user_id')->constrained('users');
            $table->index(['branch_id', 'employee_id', 'starts_at']);
            $table->timestamps();
        });

        Schema::create('appointment_services', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('appointment_id')->constrained();
            $table->foreignId('service_id')->constrained();
            $table->string('name', 120);
            $table->decimal('price', 10, 2);
            $table->unsignedSmallInteger('duration_minutes');
            $table->timestamps();
        });

        Schema::create('visits', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('branch_id')->constrained();
            $table->foreignId('customer_id')->constrained();
            $table->foreignId('appointment_id')->nullable()->unique()->constrained();
            $table->foreignId('chair_id')->nullable()->constrained();
            $table->date('business_date');
            $table->unsignedInteger('queue_number');
            $table->string('status', 30)->default('waiting');
            $table->foreignId('created_by_user_id')->constrained('users');
            $table->unique(['branch_id', 'business_date', 'queue_number']);
            $table->timestamps();
        });

        Schema::create('tickets', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('visit_id')->unique()->constrained();
            $table->foreignId('employee_id')->constrained();
            $table->string('status', 30)->default('open');
            $table->timestamps();
        });

        Schema::create('ticket_items', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('ticket_id')->constrained();
            $table->foreignId('service_id')->nullable()->constrained();
            $table->foreignId('product_id')->nullable()->constrained();
            $table->string('name', 120);
            $table->decimal('unit_price', 10, 2);
            $table->unsignedSmallInteger('duration_minutes')->default(0);
            $table->unsignedInteger('quantity');
            $table->timestamp('completed_at')->nullable();
            $table->json('inventory_snapshot')->nullable();
            $table->timestamps();
        });

        Schema::create('invoices', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('ticket_id')->unique()->constrained();
            $table->foreignId('actor_id')->constrained('users');
            $table->decimal('amount', 12, 2);
            $table->char('currency', 3);
            $table->string('payment_method', 20);
            $table->string('reference', 120)->nullable();
            $table->string('idempotency_key', 100);
            $table->date('business_date');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('invoices');
        Schema::dropIfExists('ticket_items');
        Schema::dropIfExists('tickets');
        Schema::dropIfExists('visits');
        Schema::dropIfExists('appointment_services');
        Schema::dropIfExists('appointments');
        Schema::dropIfExists('customers');
    }
};
