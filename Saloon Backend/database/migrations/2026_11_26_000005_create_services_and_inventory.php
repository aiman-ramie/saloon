<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Catalogs, service inventory requirements, balances, and stock movements. */
return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('services', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('salon_id')->constrained();
            $table->string('name', 120);
            $table->decimal('base_price', 10, 2);
            $table->unsignedSmallInteger('duration_minutes');
            $table->timestamps();
        });
        Schema::create('products', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('salon_id')->constrained();
            $table->string('name', 120);
            $table->string('sku', 60);
            $table->string('unit', 60);
            $table->decimal('sale_price', 10, 2);
            $table->unsignedInteger('minimum_stock_level');
            $table->unique(['salon_id', 'sku']);
            $table->timestamps();
        });
        Schema::create('service_inventory', function (Blueprint $table): void {
            $table->foreignId('service_id')->constrained();
            $table->foreignId('product_id')->constrained();
            $table->decimal('quantity', 8, 3);
            $table->primary(['service_id', 'product_id']);
        });
        Schema::create('stock_balances', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('product_id')->constrained();
            $table->foreignId('branch_id')->constrained();
            $table->decimal('on_hand_quantity', 8, 3)->default(0);
            $table->decimal('weighted_avg_unit_cost', 10, 4)->nullable();
            $table->unique(['product_id', 'branch_id']);
            $table->timestamps();
        });
        Schema::create('stock_movements', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('product_id')->constrained();
            $table->foreignId('branch_id')->constrained();
            $table->foreignId('actor_id')->constrained('users');
            $table->string('kind', 20);
            $table->decimal('quantity', 8, 3);
            $table->decimal('on_hand_quantity', 8, 3);
            $table->decimal('unit_cost', 10, 4);
            $table->string('supplier_text', 120)->nullable();
            $table->string('grn_reference', 100)->nullable();
            $table->date('receipt_date')->nullable();
            $table->string('reason', 500)->nullable();
            $table->string('idempotency_key', 100)->nullable();
            $table->char('payload_hash', 64)->nullable();
            $table->unique(['product_id', 'branch_id', 'idempotency_key']);
            $table->unique(['product_id', 'branch_id', 'grn_reference']);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('stock_movements');
        Schema::dropIfExists('stock_balances');
        Schema::dropIfExists('service_inventory');
        Schema::dropIfExists('products');
        Schema::dropIfExists('services');
    }
};
