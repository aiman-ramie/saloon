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
        Schema::table('users', function (Blueprint $table): void {
            $table->string('username', 80)->nullable()->unique();
        });

        $used = [];
        DB::table('users')->select(['id', 'email'])->orderBy('id')->chunkById(100, function ($users) use (&$used): void {
            foreach ($users as $user) {
                $base = Str::slug(Str::before($user->email, '@')) ?: 'user';
                $base = substr($base, 0, 72);
                $username = $base;
                $suffix = 2;

                while (isset($used[strtolower($username)])) {
                    $username = substr($base, 0, 72 - strlen((string) $suffix) - 1).'-'.$suffix++;
                }

                $used[strtolower($username)] = true;
                DB::table('users')->where('id', $user->id)->update(['username' => $username]);
            }
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropUnique(['username']);
            $table->dropColumn('username');
        });
    }
};
