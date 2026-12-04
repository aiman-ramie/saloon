<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('service_categories', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('salon_id')->constrained();
            $table->string('name', 120);
            $table->string('name_key', 120);
            $table->unique(['salon_id', 'name_key']);
            $table->timestamps();
        });

        DB::table('services')->whereNotNull('category')->where('category', '<>', '')
            ->select('salon_id', 'category')->distinct()->orderBy('salon_id')->orderBy('category')->get()->each(function ($service): void {
                $name = trim($service->category);
                if ($name === '') {
                    return;
                }
                $identity = ['salon_id' => $service->salon_id, 'name_key' => Str::lower($name)];
                $category = DB::table('service_categories')->where($identity)->first();
                if ($category === null) {
                    DB::table('service_categories')->insert($identity + ['name' => $name, 'created_at' => now(), 'updated_at' => now()]);
                }
                DB::table('services')->where('salon_id', $service->salon_id)->where('category', $service->category)
                    ->update(['category' => $category?->name ?? $name]);
            });
    }

    public function down(): void
    {
        Schema::dropIfExists('service_categories');
    }
};
