<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Track the outcome of manual receptionist calls and who recorded them.
return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('appointments', function (Blueprint $table): void {
            $table->string('reminder_outcome', 20)->default('pending');
            $table->timestamp('reminded_at')->nullable();
            $table->foreignId('reminded_by_user_id')->nullable()->constrained('users');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('appointments', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('reminded_by_user_id');
            $table->dropColumn(['reminder_outcome', 'reminded_at']);
        });
    }
};
