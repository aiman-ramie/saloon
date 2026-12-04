<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/** Tenant, branch, account, package, and subscription schema. */
return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('salons', function (Blueprint $table): void {
            $table->id();
            $table->string('name', 120);
            $table->char('currency', 3);
            $table->timestamps();
        });

        Schema::create('branches', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('salon_id')->constrained();
            $table->string('name', 120);
            $table->unique(['salon_id', 'id']);
            $table->timestamps();
        });

        Schema::table('users', function (Blueprint $table): void {
            $table->string('role', 30)->nullable();
            $table->string('phone', 30)->nullable();
            $table->foreignId('salon_id')->nullable()->constrained();
            $table->foreignId('branch_id')->nullable();
            $table->foreign(['salon_id', 'branch_id'])->references(['salon_id', 'id'])->on('branches');
        });

        Schema::create('packages', function (Blueprint $table): void {
            $table->id();
            $table->string('name', 60)->unique();
            $table->unsignedSmallInteger('term_months')->nullable();
        });

        DB::table('packages')->insert([
            ['name' => 'Basic'],
            ['name' => 'Professional'],
            ['name' => 'Enterprise'],
        ]);

        Schema::create('subscriptions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('salon_id')->constrained();
            $table->foreignId('package_id')->constrained();
            $table->foreignId('created_by_user_id')->constrained('users');
            $table->date('starts_on');
            $table->date('ends_before');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('subscriptions');
        Schema::dropIfExists('packages');
        Schema::table('users', function (Blueprint $table): void {
            $table->dropForeign(['salon_id', 'branch_id']);
            $table->dropConstrainedForeignId('salon_id');
            $table->dropColumn(['branch_id', 'role', 'phone']);
        });
        Schema::dropIfExists('branches');
        Schema::dropIfExists('salons');
    }
};
