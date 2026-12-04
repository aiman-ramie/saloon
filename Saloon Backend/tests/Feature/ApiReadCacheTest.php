<?php

use App\Http\ReadCache;
use App\Models\Customer;
use App\Models\Service;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;

uses(RefreshDatabase::class);

it('reuses table reads, separates filters and tenants, and refreshes after a successful write', function (): void {
    config(['cache.api.enabled' => true, 'cache.api.store' => 'array']);
    $this->seed();

    $owner = User::where('email', 'salon-owner-1@salonos.test')->firstOrFail();
    $other = User::where('email', 'salon-owner-2@salonos.test')->firstOrFail();
    $headers = ['Accept' => 'application/json'];
    $payload = ['full_name' => 'Cache Verified Customer', 'mobile' => '03005550999'];
    $this->actingAs($owner, 'web');
    $id = $this->postJson('/api/v1/customers', ['full_name' => 'Original Cache Sample', 'mobile' => '03005550998'])
        ->assertCreated()->json('data.id');
    $customer = Customer::findOrFail($id);
    $path = '/api/v1/customers/'.$id;

    $this->get($path, $headers)->assertOk()->assertJsonPath('data.full_name', $customer->full_name);
    $this->get('/api/v1/customers?per_page=1', $headers)->assertOk()->assertJsonPath('data.per_page', 1);
    $this->get('/api/v1/customers?per_page=2', $headers)->assertOk()->assertJsonPath('data.per_page', 2);

    // Direct writes emulate an external change to prove a repeated read actually hits the cache.
    $customer->update(['full_name' => 'Uncached Search Sample']);
    $this->get($path, $headers)->assertOk()->assertJsonMissing(['full_name' => 'Uncached Search Sample']);
    $this->get('/api/v1/customers?search=Uncached+Search+Sample', $headers)
        ->assertOk()->assertJsonPath('data.data.0.full_name', 'Uncached Search Sample');
    $this->actingAs($other, 'web')->get($path, $headers)->assertNotFound();

    $this->actingAs($owner, 'web')->patchJson($path, ['full_name' => ''])->assertUnprocessable();
    $this->get($path, $headers)->assertOk()->assertJsonMissing(['full_name' => 'Uncached Search Sample']);
    $this->patchJson($path, $payload)->assertOk();
    $this->get($path, $headers)->assertOk()->assertJsonPath('data.full_name', $payload['full_name']);
    $this->get('/api/v1/customers?per_page=5', $headers)->assertOk()->assertJsonFragment($payload);
});

it('reuses the service catalog for an hour and refreshes it immediately after an API update', function (): void {
    config(['cache.api.enabled' => true, 'cache.api.store' => 'array']);
    $this->seed();
    $owner = User::where('email', 'salon-owner-1@salonos.test')->firstOrFail();
    $this->actingAs($owner, 'web');
    $fields = ['name' => 'Cached Service', 'category' => 'Hair', 'base_price' => '500'];
    $this->postJson('/api/v1/services/categories', ['name' => 'Hair'])->assertCreated();
    $id = $this->postJson('/api/v1/services', $fields)->assertCreated()->json('data.id');
    $catalog = '/api/v1/services?per_page=100';
    $headers = ['Accept' => 'application/json'];
    $this->get($catalog, $headers)->assertOk()->assertJsonFragment(['name' => 'Cached Service']);

    Service::whereKey($id)->update(['name' => 'External Change']);
    $this->travel(45)->minutes();
    $this->get($catalog, $headers)->assertOk()->assertJsonFragment(['name' => 'Cached Service']);
    $this->patchJson("/api/v1/services/{$id}", ['name' => 'Updated Service'] + $fields)->assertOk();
    $this->get($catalog, $headers)->assertOk()->assertJsonFragment(['name' => 'Updated Service']);

    Service::whereKey($id)->update(['name' => 'After Expiry']);
    $this->travel(61)->minutes();
    $this->get($catalog, $headers)->assertOk()->assertJsonFragment(['name' => 'After Expiry']);
    $this->travelBack();
});

it('returns a fresh response when the Redis store is unreachable', function (): void {
    config(['cache.api.enabled' => true, 'cache.api.store' => 'redis']);
    Cache::shouldReceive('store')->with('redis')->once()->andThrow(new RuntimeException('Connection unavailable'));
    $request = \Illuminate\Http\Request::create('/api/v1/customers');
    $request->setUserResolver(fn () => new User(['role' => 'salon_admin', 'salon_id' => 1]));

    $response = ReadCache::remember($request, fn () => response()->json(['data' => ['fresh']]));

    expect($response->getData(true))->toBe(['data' => ['fresh']]);
});
