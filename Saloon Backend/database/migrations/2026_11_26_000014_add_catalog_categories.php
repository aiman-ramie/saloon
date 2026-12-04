<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('services', fn (Blueprint $table) => $table->string('category', 120)->nullable());
        Schema::table('products', fn (Blueprint $table) => $table->string('category', 120)->nullable());
    }

    public function down(): void
    {
        Schema::table('services', fn (Blueprint $table) => $table->dropColumn('category'));
        Schema::table('products', fn (Blueprint $table) => $table->dropColumn('category'));
    }
};
