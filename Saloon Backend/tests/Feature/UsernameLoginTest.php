<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('signs in with a username or email and rejects an incorrect password', function (): void {
    $user = (new User)->forceFill([
        'name' => 'Demo Super Admin',
        'email' => 'demo-super-admin@salonos.test',
        'password' => 'SalonOS!Demo-Admin-7vQ4',
        'role' => 'super_admin',
    ]);
    $user->save();

    expect($user->username)->toBe('demo-super-admin');

    $this->postJson('/api/v1/auth/login', [
        'username' => 'demo-super-admin',
        'password' => 'SalonOS!Demo-Admin-7vQ4',
    ])->assertOk()->assertJsonPath('data.username', 'demo-super-admin');

    $this->postJson('/api/v1/auth/login', [
        'username' => 'demo-super-admin@salonos.test',
        'password' => 'SalonOS!Demo-Admin-7vQ4',
    ])->assertOk()->assertJsonPath('data.username', 'demo-super-admin');

    $this->postJson('/api/v1/auth/login', [
        'username' => 'demo-super-admin@salonos.test',
        'password' => 'incorrect-password',
    ])->assertUnprocessable()->assertJsonValidationErrors('username');
});
