<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Str;

/** Laravel login account with a role and optional tenant membership. */
class User extends Authenticatable
{
    use HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'username',
        'email',
        'password',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'password' => 'hashed',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (User $user): void {
            if ($user->username || ! $user->email) {
                return;
            }

            $base = substr(Str::slug(Str::before($user->email, '@')) ?: 'user', 0, 72);
            $username = $base;
            $suffix = 2;

            while (static::where('username', $username)->exists()) {
                $username = substr($base, 0, 72 - strlen((string) $suffix) - 1).'-'.$suffix++;
            }

            $user->username = $username;
        });
    }
}
