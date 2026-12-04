<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Subscription price snapshots, notes, and superseded terms. */
return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('packages', function (Blueprint $table): void {
            $table->decimal('price_pkr', 12, 2)->nullable();
        });

        Schema::table('subscriptions', function (Blueprint $table): void {
            $table->text('renewal_note')->nullable();
            $table->decimal('charged_amount', 12, 2)->nullable();
            $table->timestamp('superseded_at')->nullable();
            $table->index(['salon_id', 'starts_on']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('subscriptions', function (Blueprint $table): void {
            $table->dropIndex(['salon_id', 'starts_on']);
            $table->dropColumn(['renewal_note', 'charged_amount', 'superseded_at']);
        });

        Schema::table('packages', function (Blueprint $table): void {
            $table->dropColumn('price_pkr');
        });
    }
};
