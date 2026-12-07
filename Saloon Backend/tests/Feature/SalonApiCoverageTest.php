<?php

use App\Models\Package;
use App\Models\Salon;
use App\Models\User;
use App\Services\CurrencyCatalog;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

it('exercises every registered API route through the salon workflows', function (): void {
    $this->travelTo(now()->setDate(2026, 11, 26)->setTime(10, 0));
    $this->seed();
    Storage::fake('public');
    Http::fake([
        CurrencyCatalog::ENDPOINT => Http::response([
            ['iso_code' => 'EUR', 'type' => 'currency'],
            ['iso_code' => 'XAU', 'type' => 'metal'],
        ]),
    ]);

    $platform = User::where('role', 'super_admin')->firstOrFail();
    $admin = User::where('email', 'salon-owner-1@salonos.test')->firstOrFail();
    $other = User::where('email', 'salon-owner-2@salonos.test')->firstOrFail();
    $basic = Package::where('name', 'Basic')->firstOrFail();
    $professional = Package::where('name', 'Professional')->firstOrFail();
    $basic->update(['term_months' => 1]);
    $professional->forceFill(['term_months' => 1, 'price_pkr' => '1500.00'])->save();
    $admin->forceFill(['password' => 'InitialTestPass2026'])->save();
    $user = $admin;
    $date = '2026-11-26';
    $covered = [];

    $send = function (string $method, string $path, array $body = [], int $status = 200, ?string $key = null) use (&$covered, &$user) {
        $uri = '/api/v1'.$path;
        Auth::forgetGuards();
        if ($user) {
            $this->actingAs($user, 'web');
        }
        $headers = $key === null ? [] : ['Idempotency-Key' => $key];
        $response = $this->json($method, $uri, $body, $headers);
        $response->assertStatus($status)->assertJsonPath('success', $status < 400)->assertJsonStructure(['message']);
        if ($status < 400) {
            $route = Route::getRoutes()->match(Request::create($uri, $method));
            $covered[$method.' '.$route->uri()] = true;
        }

        return $response;
    };
    $get = fn (string $path) => $send('GET', $path)->json('data');
    $post = fn (string $path, array $body = [], int $status = 201, ?string $key = null) => $send('POST', $path, $body, $status, $key)->json('data');
    $patch = fn (string $path, array $body) => $send('PATCH', $path, $body)->json('data');

    // Authentication and platform onboarding.
    $this->getJson('/api/health')->assertOk()->assertExactJson(['status' => 'ok']);
    $covered['GET api/health'] = true;
    $user = null;
    $send('GET', '/auth/me', [], 401)->assertJsonPath('code', 'UNAUTHENTICATED');
    $post('/auth/login', ['username' => $admin->username, 'password' => 'InitialTestPass2026'], 200);
    $user = $admin;
    $session = $get('/auth/me');
    expect($session['id'])->toBe($admin->id)->and($session['salon_brand']['name'])->not->toBeEmpty();
    $post('/auth/logout', [], 200);
    $user = null;
    $post('/auth/login', ['username' => $admin->email, 'password' => 'InitialTestPass2026'], 200);
    $post('/auth/logout', [], 200);
    $user = $admin;
    $send('GET', '/platform/dashboard', [], 403);
    $user = $platform;
    $get('/platform/dashboard?per_page=2&expires_within=7&package_id=1');
    $get('/platform/salons?search=salon&per_page=2&page=2');
    $form = $get('/platform/salons/create');
    expect($form['currencies'])->toBe(['PKR', 'USD', 'AED', 'EUR']);
    expect(array_column($form['packages'], 'name'))->toBe(['Basic', 'Professional', 'Enterprise']);
    $send('POST', '/platform/salons', [
        'salon_name' => 'Invalid Theme Salon', 'owner_name' => 'Test Owner',
        'owner_phone' => '03001111111', 'owner_email' => 'invalid-theme@salonos.test',
        'initial_password' => 'InitialTestPass2026', 'currency' => 'PKR',
        'package_id' => $basic->id, 'brand_theme' => 'unknown-scheme',
    ], 422);
    $platformPalette = [
        'primary' => '#245B78', 'sidebar' => '#19323D', 'background' => '#F1F7F9',
        'surface' => '#FFFFFF', 'surfaceAlt' => '#DDEBF0', 'text' => '#19323D',
        'muted' => '#4C6470', 'border' => '#DDEBF0',
    ];
    $send('POST', '/platform/salons', [
        'salon_name' => 'Invalid Palette Salon', 'owner_name' => 'Test Owner',
        'owner_phone' => '03001111111', 'owner_email' => 'invalid-palette@salonos.test',
        'initial_password' => 'InitialTestPass2026', 'currency' => 'PKR',
        'package_id' => $basic->id, 'brand_theme' => 'ocean-blue',
        'brand_palette' => array_replace($platformPalette, ['sidebar' => 'blue']),
    ], 422)->assertJsonValidationErrors(['brand_palette.sidebar']);

    foreach (['USD', 'AED'] as $currency) {
        $created = $post('/platform/salons', [
            'salon_name' => "Coverage Salon $currency", 'owner_name' => 'Test Owner',
            'owner_phone' => '03001111111', 'owner_email' => "coverage-$currency@salonos.test",
            'initial_password' => 'InitialTestPass2026', 'currency' => $currency, 'package_id' => $basic->id,
        ]);
        $details = $get('/platform/salons/'.$created['salon_id']);
        expect($details['salon']['currency'])->toBe($currency);
        $user = User::findOrFail($created['user_id']);
        expect($get('/auth/me')['salon_brand']['brand_theme'])->toBe(Salon::DEFAULT_BRAND_THEME);
        $user = $platform;
    }

    $new = $post('/platform/salons', ['salon_name' => 'Coverage Salon', 'owner_name' => 'Test Owner',
        'owner_phone' => '03001111111', 'owner_email' => 'coverage@salonos.test', 'initial_password' => 'InitialTestPass2026',
        'currency' => 'PKR', 'package_id' => $basic->id, 'brand_theme' => 'rose-blush',
        'brand_palette' => $platformPalette]);
    $newSalon = $new['salon_id'];
    $details = $get("/platform/salons/$newSalon");
    expect($details['salon_brand']['name'])->toBe($details['salon']['salon_name']);
    expect($details['salon_brand']['brand_palette'])->toBe($platformPalette);
    $user = User::findOrFail($new['user_id']);
    expect($get('/auth/me')['salon_brand']['brand_theme'])->toBe('rose-blush');
    expect($get('/auth/me')['salon_brand']['brand_palette'])->toBe($platformPalette);
    $user = $platform;
    $edit = ['salon_name' => 'Updated Coverage Salon', 'owner_name' => 'Updated Owner',
        'owner_phone' => '03002222222', 'owner_email' => $details['salon']['owner_email']];
    $editTheme = $edit + ['brand_theme' => 'sage-green', 'brand_palette' => null];
    $user = $admin;
    $send('PATCH', "/platform/salons/$newSalon", $editTheme, 403);
    $user = $platform;
    $send('PATCH', "/platform/salons/$newSalon", array_replace($editTheme, ['owner_email' => $admin->email]), 422);
    $patch("/platform/salons/$newSalon", $editTheme);
    $updated = $get("/platform/salons/$newSalon")['salon'];
    foreach ($edit as $field => $value) {
        expect($updated[$field])->toBe($value);
    }
    expect($get("/platform/salons/$newSalon")['salon_brand']['brand_theme'])->toBe('sage-green');
    expect($get("/platform/salons/$newSalon")['salon_brand']['brand_palette'])->toBeNull();
    $password = ['password' => 'NewOwnerPassword2026@', 'password_confirmation' => 'NewOwnerPassword2026@'];
    $user = $admin;
    $send('PATCH', "/platform/salons/$newSalon/owner-password", $password, 403);
    $user = $platform;
    $send('PATCH', "/platform/salons/$newSalon/owner-password", array_replace($password, ['password_confirmation' => 'Mismatch']), 422);
    $patch("/platform/salons/$newSalon/owner-password", $password);
    $owner = User::findOrFail($new['user_id']);
    expect(\Illuminate\Support\Facades\Hash::check($password['password'], $owner->password))->toBeTrue();
    $get("/platform/salons/$newSalon/renew");
    $send('POST', "/platform/salons/$newSalon/renew", ['action' => 'renew', 'package_id' => $professional->id, 'starts_on' => $date], 422);
    $send('POST', "/platform/salons/$newSalon/renew", ['action' => 'change_package', 'package_id' => $basic->id, 'starts_on' => $date], 422);
    $send('POST', "/platform/salons/$newSalon/renew", ['action' => 'change_package', 'package_id' => $professional->id, 'starts_on' => '2026-11-25'], 422);
    $immediate = $post("/platform/salons/$newSalon/renew", ['action' => 'change_package', 'package_id' => $professional->id, 'starts_on' => $date]);
    expect($immediate['starts_on'])->toBe($date);
    expect($immediate['package_id'])->toBe($professional->id);
    $send('POST', "/platform/salons/$newSalon/renew", ['action' => 'renew', 'starts_on' => $date], 422);
    $scheduled = $post("/platform/salons/$newSalon/renew", ['action' => 'renew', 'starts_on' => $immediate['ends_before']]);
    expect($scheduled['starts_on'])->toBe($immediate['ends_before']);
    expect($scheduled['package_id'])->toBe($professional->id);
    $form = $get("/platform/salons/$newSalon/renew");
    expect($form['scheduled_subscription']['id'])->toBe($scheduled['id']);
    $send('POST', "/platform/salons/$newSalon/renew", ['action' => 'change_package', 'package_id' => $basic->id, 'starts_on' => $date], 422);

    // Salon settings and account forms.
    $user = $admin;
    $profileBefore = $get('/salon/profile?include_timezones=1');
    expect($profileBefore['phone'])->toBe($admin->phone);
    expect($profileBefore['timezones'])->toContain('Asia/Karachi', 'America/New_York', 'Pacific/Auckland');
    $profileFields = ['address' => 'Main Road', 'timezone' => 'Pacific/Auckland', 'city' => 'Auckland', 'country' => 'New Zealand'];
    $send('PATCH', '/salon/profile', $profileFields + ['name' => 'Unauthorized name', 'phone' => '03001111111'], 422);
    $profile = $patch('/salon/profile', $profileFields);
    expect($profile)->toMatchArray($profileFields + ['name' => $profileBefore['name'], 'phone' => $profileBefore['phone']]);
    $patch('/salon/profile', array_replace($profileFields, ['timezone' => 'Asia/Karachi']));
    $palette = [
        'primary' => '#245B78', 'sidebar' => '#19323D', 'background' => '#F1F7F9',
        'surface' => '#FFFFFF', 'surfaceAlt' => '#DDEBF0', 'text' => '#19323D',
        'muted' => '#4C6470', 'border' => '#DDEBF0',
    ];
    $savedTheme = $patch('/salon/theme', ['brand_theme' => 'ocean-blue', 'brand_palette' => $palette]);
    expect($savedTheme)->toMatchArray(['brand_theme' => 'ocean-blue', 'brand_palette' => $palette]);
    expect($get('/auth/me')['salon_brand']['brand_palette'])->toBe($palette);
    $receptionist = (new User)->forceFill([
        'name' => 'Palette Test Receptionist', 'username' => 'palette-test-receptionist',
        'email' => 'palette-test-receptionist@salonos.test', 'password' => 'InitialTestPass2026',
        'role' => 'receptionist', 'salon_id' => $admin->salon_id, 'branch_id' => $admin->branch_id,
    ]);
    $receptionist->save();
    $user = $receptionist;
    expect($get('/auth/me')['salon_brand']['brand_palette'])->toBe($palette);
    $send('PATCH', '/salon/theme', ['brand_theme' => 'ocean-blue', 'brand_palette' => $palette], 403);
    $user = $admin;
    $receptionist->delete();
    $send('PATCH', '/salon/theme', [
        'brand_theme' => 'ocean-blue', 'brand_palette' => array_replace($palette, ['sidebar' => 'blue']),
    ], 422)->assertJsonValidationErrors(['brand_palette.sidebar']);
    $incompletePalette = $palette;
    unset($incompletePalette['border']);
    $send('PATCH', '/salon/theme', [
        'brand_theme' => 'ocean-blue', 'brand_palette' => $incompletePalette,
    ], 422)->assertJsonValidationErrors(['brand_palette.border']);
    $resetTheme = $patch('/salon/theme', ['brand_theme' => 'ocean-blue', 'brand_palette' => null]);
    expect($resetTheme['brand_palette'])->toBeNull();
    $logo = UploadedFile::fake()->createWithContent('logo.png', base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jF2sAAAAASUVORK5CYII='));
    $this->post('/api/v1/salon/profile/logo', ['logo' => $logo], ['Accept' => 'application/json'])->assertOk()->assertJsonPath('success', true);
    $covered['POST api/v1/salon/profile/logo'] = true;
    $combined = $this->post('/api/v1/salon/profile', [
        '_method' => 'PATCH', 'address' => 'Updated Main Road', 'timezone' => 'Asia/Karachi',
        'logo' => UploadedFile::fake()->createWithContent('new-logo.png', $logo->get()),
    ], ['Accept' => 'application/json'])->assertOk()->assertJsonPath('data.address', 'Updated Main Road');
    Storage::disk('public')->assertExists($combined->json('data.logo_path'));
    $chair = $post('/salon/chairs', ['name' => 'Chair 1'])['id'];
    $patch("/salon/chairs/$chair", ['name' => 'Chair 01', 'description' => 'Window chair']);
    $get('/salon/chairs?active=1');
    expect($get("/salon/chairs/$chair")['description'])->toBe('Window chair');
    $spareChair = $post('/salon/chairs', ['name' => 'Spare'])['id'];
    foreach (['POST' => '/salon/chairs', 'PATCH' => "/salon/chairs/$spareChair"] as $method => $path) {
        $send($method, $path, ['name' => 'Chair 01'], 422)
            ->assertJsonPath('errors.name.0', 'A chair with this name already exists in this branch.');
    }
    $post("/salon/chairs/$spareChair/deactivate", [], 200);
    expect($patch("/salon/chairs/$spareChair", ['name' => 'Spare', 'active' => true])['active'])->toBeTrue();
    $post("/salon/chairs/$spareChair/deactivate", [], 200);
    $hours = array_map(fn ($day) => ['weekday' => $day, 'is_closed' => false, 'opens_at' => '08:00', 'closes_at' => '21:00'], range(1, 7));
    $send('PUT', '/salon/opening-hours', ['days' => $hours]);
    $get('/salon/opening-hours');
    $holiday = ['name' => 'Holiday', 'closure_date' => '2026-11-30', 'is_all_day' => true, 'repeats_yearly' => false];
    $closure = $post('/salon/closures', $holiday)['id'];
    $get('/salon/closures');
    $get("/salon/closures/$closure");
    $patch("/salon/closures/$closure", ['name' => 'Holiday revised'] + $holiday);
    $send('DELETE', "/salon/closures/$closure");
    $subscription = $get('/salon/subscription');
    $filteredSubscription = $get('/salon/subscription?search=nonexistent-package');
    expect($filteredSubscription['history']['total'])->toBe(0);
    expect($filteredSubscription['current_subscription'])->toBe($subscription['current_subscription']);

    // Catalog forms, audited stock changes, and inventory reads.
    $productInput = ['name' => 'Coverage Shampoo', 'sku' => 'COV-01', 'unit' => 'Bottle', 'sale_price' => '200', 'minimum_stock_level' => 2];
    $product = $post('/products', $productInput)['id'];
    $inventoryInput = array_diff_key($productInput, ['sku' => true]);
    $generatedInventory = $post('/products', array_replace($inventoryInput, ['name' => 'Inventory Without SKU']));
    expect($generatedInventory['sku'])->toStartWith('INV-');
    $generatedId = $generatedInventory['id'];
    $updatedInventory = $patch("/products/$generatedId", array_replace($inventoryInput, ['name' => 'Updated Inventory Without SKU']));
    expect($updatedInventory['sku'])->toBe($generatedInventory['sku']);
    $opening = $post('/products', array_replace($inventoryInput, [
        'name' => 'Inventory With Opening Stock', 'opening_stock' => '2.500', 'opening_purchase_cost' => '12.50',
    ]));
    $openingId = $opening['id'];
    expect($get("/products/$openingId"))->toMatchArray(['on_hand_quantity' => '2.500', 'unit_locked' => true]);
    expect($get("/products/$generatedId")['unit_locked'])->toBeFalse();
    expect($get("/products/$openingId/stock-history")['data'][0]['kind'])->toBe('receipt');
    $patch("/products/$product", ['sale_price' => '250'] + $productInput);
    $post("/products/$product/receive", ['quantity' => 10, 'purchase_cost' => '20', 'receipt_date' => $date, 'minimum_stock_level' => 3]);
    expect($get("/products/$product")['minimum_stock_level'])->toBe(3);
    $firstStock = $post("/products/$product/add-quantity", ['quantity' => 1], 201, 'coverage-stock');
    expect($post("/products/$product/add-quantity", ['quantity' => 1], 201, 'coverage-stock'))->toBe($firstStock);
    $post("/products/$product/adjust", ['direction' => 'decrease', 'quantity' => 1, 'reason' => 'Count correction']);
    $serviceCategory = $post('/services/categories', ['name' => 'Hair'])['id'];
    expect($get('/services/categories')[0]['service_count'])->toBe(0);
    $send('POST', '/services/categories', ['name' => 'hair'], 422)->assertJsonValidationErrors('name');
    $serviceInput = ['name' => 'Coverage Cut', 'category' => 'Hair', 'base_price' => '500',
        'inventory' => [['product_id' => $product, 'quantity' => '0.250']]];
    $service = $post('/services', $serviceInput)['id'];
    $patch("/services/$service", ['base_price' => '600'] + $serviceInput);
    expect($get("/services/$service")['service']['duration_minutes'])->toBe(30);
    $post("/services/$service/deactivate", [], 200);
    $post("/services/$service/activate", [], 200);
    foreach (['/services?search=Coverage', '/services/create', "/services/$service", '/products?stock_status=in_stock',
        "/products/$product", "/products/$product/stock-history", '/stock-history', '/stock-corrections', '/inventory/overview'] as $path) {
        $get($path);
    }

    expect($get('/services?search=nonexistent-service')['categories'])->toContain('Hair');
    expect($get('/services/create')['categories'])->toContain('Hair');
    expect($get("/services/$service")['categories'])->toContain('Hair');
    expect($get('/services?category=Hair&active=1')['data'][0]['id'])->toBe($service);
    expect($get("/products/$product"))->not->toHaveKey('category');
    expect($get('/inventory/overview?per_page=1')['alert_page'])->toHaveKey('total');
    expect($get('/stock-corrections?search=Count+correction')['data'][0]['reason'])->toBe('Count correction');

    // HR forms, salary history, attendance, and receptionist access setup.
    $employeeInput = ['name' => 'Coverage Stylist', 'phone' => '03001112222', 'role' => 'stylist'];
    $employee = $post('/employees', $employeeInput + ['fixed_monthly_salary' => '450'])['id'];
    $secondStylist = $post('/employees', ['name' => 'Coverage Second Stylist', 'phone' => '03003334444',
        'role' => 'stylist', 'fixed_monthly_salary' => '450'])['id'];
    $patch("/employees/$employee", ['name' => 'Coverage Stylist Edited'] + $employeeInput);
    $post("/employees/$employee/salary-rates", ['amount' => '500', 'effective_date' => '2026-12-01']);
    $receptionist = $post('/employees', ['name' => 'Coverage Reception', 'phone' => '03002221111', 'role' => 'receptionist', 'fixed_monthly_salary' => '450'])['id'];
    $post("/employees/$receptionist/receptionist-password", ['email' => 'reception@salonos.test', 'username' => 'reception',
        'new_password' => 'ReceptionTest2026', 'new_password_confirmation' => 'ReceptionTest2026'], 200);
    expect(User::where('email', 'reception@salonos.test')->value('username'))->toBe('reception');
    $post("/employees/$receptionist/deactivate", [], 200);
    $post("/employees/$receptionist/activate", [], 200);
    expect(User::where('email', 'reception@salonos.test')->value('role'))->toBe('disabled');
    $post("/employees/$receptionist/receptionist-password", [
        'username' => 'reception',
        'new_password' => 'ReceptionTest2026', 'new_password_confirmation' => 'ReceptionTest2026',
    ], 200);
    expect(User::where('email', 'reception@salonos.test')->value('role'))->toBe('receptionist');
    $inactive = $post('/employees', ['name' => 'Inactive'] + $employeeInput + ['fixed_monthly_salary' => '450'])['id'];
    $post("/employees/$inactive/deactivate", [], 200);
    expect($post("/employees/$inactive/activate", [], 200)['active'])->toBeTrue();
    $post("/employees/$inactive/deactivate", [], 200);
    $workday = ['employee_id' => $employee, 'business_date' => $date];
    $shiftInput = $workday + ['is_day_off' => false, 'start_time' => '08:00', 'end_time' => '20:00'];
    $shift = $post('/shifts', $shiftInput)['id'];
    $patch("/shifts/$shift", ['end_time' => '21:00'] + $shiftInput);
    $attendanceEntries = ['business_date' => $date, 'entries' => [['employee_id' => $employee, 'status' => 'present']]];
    $post('/attendance/bulk', $attendanceEntries);
    $attendance = $get("/employees/options?attendance_date=$date")['attendance_by_employee'][$employee]['id'];
    $send('POST', '/attendance/bulk', $attendanceEntries, 422)->assertJsonValidationErrors('entries');
    $patch("/attendance/$attendance", $workday + ['status' => 'late']);
    $bulk = ['business_date' => '2026-11-25', 'entries' => [
        ['employee_id' => $employee, 'status' => 'present'],
        ['employee_id' => $receptionist, 'status' => 'leave'],
    ]];
    expect($post('/attendance/bulk', $bulk)['count'])->toBe(2);
    $this->assertDatabaseHas('attendance', [
        'employee_id' => $receptionist, 'business_date' => '2026-11-25', 'status' => 'leave',
    ]);
    $send('POST', '/attendance/bulk', $bulk, 422)->assertJsonValidationErrors('entries');
    expect($get('/employees/options?attendance_date=2026-11-25')['attendance_by_employee'][$receptionist]['status'])->toBe('leave');
    $leaveInput = ['employee_id' => $employee, 'starts_at' => '2026-11-27T09:00', 'ends_at' => '2026-11-27T10:00'];
    $leave = $post('/leaves', $leaveInput)['id'];
    $patch("/leaves/$leave", $leaveInput + ['reason' => 'Personal']);
    $post("/leaves/$leave/approve", [], 200);
    $post("/leaves/$leave/cancel", [], 200);
    $get("/salary-payments/preview?employee_id=$employee&salary_month=2026-11");
    $payout = $post('/salary-payments', ['employee_id' => $employee, 'salary_month' => '2026-11', 'payment_method' => 'cash', 'drawer_cash' => true]);
    expect($payout['amount'])->toBe('450.00');
    foreach (['/employees?role=stylist', '/employees/options', "/employees/$employee", "/employees/$employee/profile",
        '/shifts', "/shifts/$shift", '/attendance', "/attendance/$attendance", '/leaves', "/leaves/$leave", '/salary-payments'] as $path) {
        $get($path);
    }

    // Front Desk, isolated branch access, and ticket checkout.
    $user = User::where('email', 'reception@salonos.test')->firstOrFail();
    $send('POST', '/customers', ['full_name' => 'Missing Mobile'], 422)->assertJsonValidationErrors(['mobile']);
    $customerInput = ['full_name' => 'Coverage Customer', 'mobile' => '03001234567'];
    $customer = $post('/customers', $customerInput)['id'];
    $patch("/customers/$customer", ['full_name' => 'Coverage Customer Edited'] + $customerInput);
    $bookingCustomers = $get('/front-desk/form-options?all_customers=1')['customers']['data'];
    expect(array_column($bookingCustomers, 'id'))->toContain($customer);
    $bookingInput = ['chair_id' => $chair, 'customer_id' => $customer, 'employee_id' => $employee, 'service_ids' => [$service], 'starts_at' => $date.'T16:00'];
    $staff = $get("/appointments/available-staff?starts_at={$date}T16:00&service_ids%5B0%5D=$service");
    expect(array_column($staff, 'id'))->toContain($employee)->not->toContain($secondStylist);
    $afterClosing = $get("/appointments/available-staff?starts_at={$date}T23:30&service_ids%5B0%5D=$service");
    expect(array_column($afterClosing, 'id'))->not->toContain($employee);
    $appointment = $post('/appointments', $bookingInput)['id'];
    $sameSlot = "/appointments/available-staff?starts_at={$date}T16:00&service_ids%5B0%5D=$service";
    expect(array_column($get($sameSlot), 'id'))->not->toContain($employee);
    expect(array_column($get("$sameSlot&appointment_id=$appointment"), 'id'))->toContain($employee);
    $patch("/appointments/$appointment/reminder", ['outcome' => 'contacted']);
    expect($get('/appointments/reminders?outcome=contacted')['total'])->toBe(1);
    expect($get("/appointments/$appointment")['chair_id'])->toBe($chair);
    $send('POST', '/appointments', array_replace($bookingInput, ['employee_id' => $secondStylist]), 422)
        ->assertJsonValidationErrors('chair_id');
    $patch("/appointments/$appointment", ['starts_at' => $date.'T17:00'] + $bookingInput);
    $cancel = $post('/appointments', ['starts_at' => $date.'T18:00'] + $bookingInput)['id'];
    $post("/appointments/$cancel/cancel", [], 200);
    $visit = $post("/appointments/$appointment/check-in")['id'];
    $arrived = $get('/appointments?status=checked_in&search=Coverage%20Customer')['data'][0];
    expect($arrived['visit_id'])->toBe($visit)->and($arrived['visit_status'])->toBe('waiting');
    $post("/visits/$visit/left-without-service", [], 200);
    expect($get("/customers?visit_status=left_without_service&last_visit=$date&per_page=1")['data'][0]['id'])->toBe($customer);
    expect($get("/customers?visit_status=completed&last_visit=$date")['total'])->toBe(0);
    expect($get("/customers/$customer/history?status=left_without_service&to=$date")['visits']['data'][0]['id'])->toBe($visit);
    $get("/front-desk/live-floor?date=$date&chair_id=$chair");
    $filters = "date=$date&employee_id=$employee&search=Coverage%20Customer&per_page=1";
    expect($get("/appointments?$filters&status=left_without_service")['data'][0]['id'])->toBe($appointment);
    expect($get("/appointments?$filters&status=checked_in")['total'])->toBe(0);
    expect($get("/appointments?$filters&status=cancelled")['data'][0]['id'])->toBe($cancel);
    $dashboard = $get("/front-desk/dashboard?$filters&status=left_without_service");
    expect($dashboard['date'])->toBe($date)
        ->and($dashboard['metrics']['appointments'])->toBe(2)
        ->and($dashboard['appointments']['total'])->toBe(1)
        ->and($dashboard['appointments']['data'][0]['id'])->toBe($appointment);
    $walkIn = $post('/visits/walk-in', ['customer_id' => $customer])['id'];
    expect($get("/visits?status=waiting&arrival_date=$date")['data'][0]['id'])->toBe($walkIn);
    $assignmentPath = "/visits/assignment-options?service_ids%5B0%5D=$service";
    $available = $get("$assignmentPath&visit_id=$walkIn");
    expect(array_column($available['employees'], 'id'))->toContain($employee)->not->toContain($secondStylist);
    expect(array_column($available['chairs'], 'id'))->toContain($chair);
    $assigned = $post('/visits/assign-service', ['visit_id' => $walkIn, 'chair_id' => $chair] + $bookingInput);
    expect($assigned['visit']['started_at'])->not->toBeNull();
    expect($get("/visits/$walkIn")['visit']['started_at'])->toBe($assigned['visit']['started_at']);
    expect($get("/visits?status=in_service&chair_id=$chair&employee_id=$employee")['data'][0]['id'])->toBe($walkIn);
    $ticket = $assigned['ticket']['id'];
    $occupied = $get($assignmentPath);
    expect(array_column($occupied['chairs'], 'id'))->not->toContain($chair);
    expect(array_column($occupied['employees'], 'id'))->not->toContain($employee);
    // Existing retail lines must still settle and decrement stock after the write routes are retired.
    \App\Models\TicketItem::create([
        'ticket_id' => $ticket, 'product_id' => $product, 'name' => 'Coverage Shampoo',
        'unit_price' => '250.00', 'quantity' => 2, 'duration_minutes' => 0,
    ]);
    expect($get("/tickets/$ticket/checkout")['total'])->toBe('1100.00');
    $invoice = $post("/tickets/$ticket/checkout", ['payment_method' => 'cash'], 201, 'coverage-checkout')['id'];
    expect($get("/tickets/$ticket")['items'][0]['completed_at'])->not->toBeNull();
    foreach (['/front-desk/dashboard', '/front-desk/form-options', '/front-desk/live-floor', '/appointments',
        '/customers?search=Coverage&per_page=1', "/customers/$customer", "/customers/$customer/history",
        '/visits', "/visits/$walkIn", "/tickets/$ticket"] as $path) {
        $get($path);
    }
    $directoryCustomer = $get('/customers?search=Coverage%20Customer')['data'][0];
    expect((int) $directoryCustomer['left_without_service_visits'])->toBe(1)
        ->and((int) $directoryCustomer['completed_visits'])->toBe(1)
        ->and((int) $directoryCustomer['waiting_visits'])->toBe(0)
        ->and((int) $directoryCustomer['in_service_visits'])->toBe(0);
    $appointments = $get('/appointments?search=Coverage%20Customer&per_page=1');
    expect($appointments['total'])->toBe(2)
        ->and($appointments['data'][0]['id'])->toBe($appointment)
        ->and($appointments['data'][0]['services'][0]['service_id'])->toBe($service);
    expect($get('/appointments?search=Coverage%20Customer&per_page=1&page=2')['data'][0]['id'])->toBe($cancel);

    $secondBranch = \App\Models\Branch::create(['salon_id' => $admin->salon_id, 'name' => 'Coverage Second Branch']);
    $user = $admin->fresh();
    $user->branch_id = $secondBranch->id;
    expect($get('/appointments?search=Coverage%20Customer')['total'])->toBe(0);
    $send('GET', "/appointments/$appointment", [], 404);
    $send('GET', "/visits/$walkIn", [], 404);

    $user = $other;
    expect(array_column($get('/front-desk/form-options?all_customers=1')['customers']['data'], 'id'))->not->toContain($customer);
    expect($get('/appointments?search=Coverage%20Customer')['total'])->toBe(0);
    $send('GET', "/appointments/$appointment", [], 404);
    $send('GET', "/customers/$customer", [], 404);

    // Refunds, expenses, closing, and report totals.
    $user = $admin->fresh();
    // Historical refunds remain part of the finance and cash reconciliation reports.
    \App\Models\Refund::create([
        'invoice_id' => $invoice, 'actor_id' => $admin->id, 'business_date' => $date,
        'amount' => '100', 'reason' => 'Adjustment', 'idempotency_key' => 'coverage-refund',
    ]);
    $get('/expenses/form-options');
    $expenseInput = ['expense_date' => $date, 'category' => 'laundry', 'title' => 'Linen', 'amount' => '25', 'payment_method' => 'cash'];
    $expense = $post('/expenses', $expenseInput)['id'];
    $get("/expenses/$expense");
    $patch("/expenses/$expense", ['title' => 'Linen Revised'] + $expenseInput);
    $post("/expenses/$expense/finalize", [], 200);
    $post("/expenses/$expense/corrections", ['amount' => '30', 'reason' => 'Receipt checked']);
    $draft = $post('/expenses', $expenseInput)['id'];
    $send('DELETE', "/expenses/$draft");
    $expenseRegister = $get('/expenses?category=laundry&status=finalized&search=Linen');
    expect($expenseRegister['metrics']['total_amount'])->toBe('30.00')
        ->and($expenseRegister['metrics']['draft_amount'])->toBe('0.00')
        ->and($expenseRegister['expenses']['data'][0]['id'])->toBe($expense);
    expect($get("/expenses/$expense")['corrections'][0]['actor'])->toBe($admin->name);
    $bankExpense = $post('/expenses', array_replace($expenseInput, [
        'title' => 'Bank-paid supply order', 'amount' => '75', 'payment_method' => 'bank_transfer',
    ]))['id'];
    $post("/expenses/$bankExpense/finalize", [], 200);
    $post('/daily-closings/opening-float', ['business_date' => $date, 'opening_cash' => '100']);
    $preview = $get("/daily-closings/preview?business_date=$date");
    expect($preview['expected_cash'])->toBe('620.00')
        ->and($preview['opening_cash'])->toBe('100.00')
        ->and($preview['cash_payments'])->toBe('1100.00')
        ->and($preview['cash_refunds'])->toBe('100.00')
        ->and($preview['cash_expenses'])->toBe('30.00')
        ->and($preview['cash_salary_payments'])->toBe('450.00');
    $send('POST', '/daily-closings', ['business_date' => $date, 'counted_cash' => '610'], 422)->assertJsonValidationErrors(['closing_notes']);
    $closing = $post('/daily-closings', ['business_date' => $date, 'counted_cash' => '620'])['id'];
    expect($get("/daily-closings?variance=balanced&from=$date&to=$date")['data'][0]['id'])->toBe($closing);
    expect($get('/daily-closings?variance=short')['total'])->toBe(0);
    expect($get("/daily-closings/$closing")['actor'])->toBe($admin->name);
    $sales = $get('/reports/sales-and-collections?compare=1&payment_method=cash');
    expect($sales['metrics']['net_collected'])->toBe('1000.00');
    expect((float) $sales['invoices']['data'][0]['refunded'])->toBe(100.0);
    $finance = $get("/reports/finance-overview?from=$date&to=$date&compare=1&payment_method=cash");
    expect($finance['comparison']['period']['to'])->toBe('2026-11-25')
        ->and($finance['metrics']['net_collected'])->toBe('1000.00');
    $dailySearch = $get("/reports/finance-overview?from=$date&to=$date&daily_search=$date&per_page=1");
    expect($dailySearch['finance_daily']['total'])->toBe(1)
        ->and($dailySearch['finance_daily']['data'][0]['business_date'])->toBe($date)
        ->and($dailySearch)->not->toHaveKey('expense_categories');
    $emptySearch = $get("/reports/finance-overview?from=$date&to=$date&daily_search=unmatched");
    expect($emptySearch['finance_daily']['total'])->toBe(0)
        ->and($emptySearch['metrics']['net_collected'])->toBe('1000.00');
    $valuation = $get("/reports/financial-and-inventory?from=$date&to=$date&as_of=$date&search=unmatched&per_page=1");
    expect($valuation['valuation']['total'])->toBe(0)->and($valuation['valuation_date'])->toBe($date);
    $serviceReport = $get('/reports/service-and-employee?group_by=service&per_page=1');
    expect($serviceReport['performance']['data'][0]['service_id'])->toBe($service)
        ->and($serviceReport['performance']['total'])->toBe(1)
        ->and($serviceReport['metrics']['completed_service_units'])->toBe(1);
    $employeeReport = $get('/reports/service-and-employee?group_by=employee&search=Coverage&per_page=1');
    expect($employeeReport['performance']['data'][0]['employee_id'])->toBe($employee)
        ->and($employeeReport['performance']['total'])->toBe(1);

    expect($get('/services/categories')[0]['service_count'])->toBe(1);
    $user = $other;
    $send('DELETE', "/services/categories/$serviceCategory", [], 404);
    $user = $admin;
    $patch("/services/categories/$serviceCategory", ['name' => 'Hair styling']);
    expect($get("/services/$service")['service']['category'])->toBe('Hair styling');
    $send('DELETE', "/services/categories/$serviceCategory");
    expect($get('/services?category_pending=1')['data'][0]['id'])->toBe($service);
    expect($get("/services/$service")['service']['category'])->toBeNull();

    // Every registered route needs a successful request, including parameterized routes.
    $expected = collect(Route::getRoutes()->getRoutes())
        ->filter(fn ($route) => str_starts_with($route->uri(), 'api/'))
        ->map(fn ($route) => $route->methods()[0].' '.$route->uri())->sort()->values()->all();
    expect(array_diff($expected, array_keys($covered)))->toBe([]);
});
