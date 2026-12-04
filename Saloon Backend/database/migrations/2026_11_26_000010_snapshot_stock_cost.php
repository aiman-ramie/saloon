<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

// Cost after each movement lets reports value stock at a past closing date.
return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        if (! Schema::hasColumn('stock_movements', 'balance_unit_cost')) {
            Schema::table('stock_movements', function (Blueprint $table): void {
                $table->decimal('balance_unit_cost', 10, 4)->nullable();
                $table->index(['branch_id', 'product_id', 'created_at'], 'stock_movements_valuation_index');
            });
        }

        // Replay existing movements in posting order. Costs use ten-thousandths and quantities use thousandths.
        $averages = [];
        DB::table('stock_movements')->orderBy('id')->chunkById(500, function ($movements) use (&$averages): void {
            foreach ($movements as $movement) {
                $key = $movement->branch_id.':'.$movement->product_id;
                $unitCost = (int) round((float) $movement->unit_cost * 10000);
                $average = $unitCost;
                if ($movement->kind === 'receipt') {
                    $quantity = (int) round((float) $movement->quantity * 1000);
                    $after = (int) round((float) $movement->on_hand_quantity * 1000);
                    if ($after > 0) {
                        $before = $after - $quantity;
                        $average = intdiv($before * ($averages[$key] ?? 0) + $quantity * $unitCost + intdiv($after, 2), $after);
                    }
                }
                $averages[$key] = $average;
                DB::table('stock_movements')->where('id', $movement->id)
                    ->update(['balance_unit_cost' => number_format($average / 10000, 4, '.', '')]);
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('stock_movements', function (Blueprint $table): void {
            $table->dropIndex('stock_movements_valuation_index');
            $table->dropColumn('balance_unit_cost');
        });
    }
};
