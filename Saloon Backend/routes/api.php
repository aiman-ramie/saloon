<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\EmployeesHrController;
use App\Http\Controllers\FinanceReportsController;
use App\Http\Controllers\FrontDeskCustomersController;
use App\Http\Controllers\Platform\SuperAdminController;
use App\Http\Controllers\ReportDataController;
use App\Http\Controllers\SalonSettingsController;
use App\Http\Controllers\ScreenDataController;
use App\Http\Controllers\ServicesInventoryController;
use Illuminate\Support\Facades\Route;

// Public health probe. Business routes below use the Laravel session and CSRF middleware.
Route::get('/health', fn () => response()->json(['status' => 'ok']));

Route::prefix('v1')->middleware(['web', 'auth:web'])->group(function (): void {
    // Front Desk lists, dashboard, and record detail screens.
    Route::get('/front-desk/dashboard', [ScreenDataController::class, 'dashboard']);
    Route::get('/front-desk/live-floor', [ScreenDataController::class, 'floor']);
    Route::get('/customers', [ScreenDataController::class, 'customers']);
    Route::get('/customers/{id}', [ScreenDataController::class, 'customer'])->whereNumber('id');
    Route::get('/customers/{id}/history', [ScreenDataController::class, 'customerHistory'])->whereNumber('id');
    Route::get('/appointments', [ScreenDataController::class, 'appointments']);
    Route::get('/appointments/reminders', [ScreenDataController::class, 'reminders']);
    Route::get('/visits', [ScreenDataController::class, 'visits']);
    Route::get('/visits/{id}', [ScreenDataController::class, 'visit'])->whereNumber('id');
    Route::get('/tickets/{id}', [ScreenDataController::class, 'ticket'])->whereNumber('id');

    // Inventory catalogs, stock movement tables, and valuation charts.
    Route::get('/services', [ScreenDataController::class, 'services']);
    Route::get('/products', [ScreenDataController::class, 'products']);
    Route::get('/products/{id}/stock-history', [ScreenDataController::class, 'productHistory'])->whereNumber('id');
    Route::get('/stock-history', [ScreenDataController::class, 'stockHistory']);
    Route::get('/stock-corrections', [ScreenDataController::class, 'stockCorrections']);
    Route::get('/inventory/overview', [ScreenDataController::class, 'inventory']);

    // HR directory, profile, scheduling, and payroll history.
    Route::get('/employees', [ScreenDataController::class, 'employees']);
    Route::get('/employees/{id}/profile', [ScreenDataController::class, 'employee'])->whereNumber('id');
    Route::get('/shifts', [ScreenDataController::class, 'shifts']);
    Route::get('/attendance', [ScreenDataController::class, 'attendance']);
    Route::get('/leaves', [ScreenDataController::class, 'leaves']);
    Route::get('/salary-payments', [ScreenDataController::class, 'salaryPayments']);

    // Salon settings lists and subscription history.
    Route::get('/salon/chairs', [ScreenDataController::class, 'chairs']);
    Route::get('/salon/closures', [ScreenDataController::class, 'closures']);
    Route::get('/salon/subscription', [ScreenDataController::class, 'subscription']);

    // Finance tables, metrics, and chart series.
    Route::get('/expenses', [ReportDataController::class, 'expenses']);
    Route::get('/daily-closings', [ReportDataController::class, 'dailyClosings']);
    Route::get('/reports/finance-overview', [ReportDataController::class, 'finance']);
    Route::get('/reports/sales-and-collections', [ReportDataController::class, 'sales']);
    Route::get('/reports/financial-and-inventory', [ReportDataController::class, 'financialInventory']);
    Route::get('/reports/service-and-employee', [ReportDataController::class, 'serviceEmployee']);
});

// Finance forms and actions for refunds, expenses, and branch cash closing.
Route::prefix('v1')->middleware(['web', 'auth:web'])->controller(FinanceReportsController::class)->group(function (): void {
    Route::get('/expenses/form-options', 'expenseOptions');
    Route::get('/expenses/{expense}', 'expenseDetail')->whereNumber('expense');
    Route::post('/expenses', 'saveExpense');
    Route::patch('/expenses/{expense}', 'saveExpense')->whereNumber('expense');
    Route::post('/expenses/{expense}/finalize', 'finalizeExpense')->whereNumber('expense');
    Route::delete('/expenses/{expense}', 'deleteExpense')->whereNumber('expense');
    Route::post('/expenses/{expense}/corrections', 'correctExpense')->whereNumber('expense');
    Route::get('/daily-closings/preview', 'closingPreview');
    Route::get('/daily-closings/{closing}', 'closingDetail')->whereNumber('closing');
    Route::post('/daily-closings/opening-float', 'saveOpeningFloat');
    Route::post('/daily-closings', 'closeDay');
});

// Front Desk forms and state transitions from booking through checkout.
Route::prefix('v1')->middleware(['web', 'auth:web'])->controller(FrontDeskCustomersController::class)->group(function (): void {
    Route::get('/front-desk/form-options', 'formOptions');
    Route::post('/customers', 'saveCustomer');
    Route::patch('/customers/{customer}', 'saveCustomer')->whereNumber('customer');
    Route::get('/appointments/available-staff', 'availableStaff');
    Route::get('/appointments/{appointment}', 'appointmentForm')->whereNumber('appointment');
    Route::post('/appointments', 'saveAppointment');
    Route::patch('/appointments/{appointment}', 'saveAppointment')->whereNumber('appointment');
    Route::post('/appointments/{appointment}/cancel', 'cancelAppointment')->whereNumber('appointment');
    Route::post('/appointments/{appointment}/check-in', 'checkIn')->whereNumber('appointment');
    Route::patch('/appointments/{appointment}/reminder', 'updateReminder')->whereNumber('appointment');
    Route::post('/visits/walk-in', 'walkIn');
    Route::get('/visits/assignment-options', 'assignmentOptions');
    Route::post('/visits/assign-service', 'assignService');
    Route::post('/visits/{visit}/left-without-service', 'leftWithoutService')->whereNumber('visit');
    Route::get('/tickets/{ticket}/checkout', 'checkoutPreview')->whereNumber('ticket');
    Route::post('/tickets/{ticket}/checkout', 'checkout')->whereNumber('ticket');
});

// HR forms and admin actions for staff, scheduling, payroll, and credentials.
Route::prefix('v1')->middleware(['web', 'auth:web'])->controller(EmployeesHrController::class)->group(function (): void {
    Route::get('/employees/options', 'employeeOptions');
    Route::get('/employees/{employee}', 'employeeForm')->whereNumber('employee');
    Route::post('/employees', 'saveEmployee');
    Route::patch('/employees/{employee}', 'saveEmployee')->whereNumber('employee');
    Route::post('/employees/{employee}/activate', 'activateEmployee')->whereNumber('employee');
    Route::post('/employees/{employee}/deactivate', 'deactivateEmployee')->whereNumber('employee');
    Route::post('/employees/{employee}/salary-rates', 'updateSalary')->whereNumber('employee');
    Route::post('/employees/{employee}/receptionist-password', 'resetReceptionistPassword')->whereNumber('employee')->middleware('throttle:10,1');
    Route::get('/shifts/{record}', 'shiftForm')->whereNumber('record');
    Route::post('/shifts', 'saveShift');
    Route::patch('/shifts/{record}', 'saveShift')->whereNumber('record');
    Route::get('/attendance/{record}', 'attendanceForm')->whereNumber('record');
    Route::post('/attendance/bulk', 'saveBulkAttendance');
    Route::patch('/attendance/{record}', 'saveAttendance')->whereNumber('record');
    Route::get('/leaves/{record}', 'leaveForm')->whereNumber('record');
    Route::post('/leaves', 'saveLeave');
    Route::patch('/leaves/{record}', 'saveLeave')->whereNumber('record');
    Route::post('/leaves/{record}/approve', 'approveLeave')->whereNumber('record');
    Route::post('/leaves/{record}/cancel', 'cancelLeave')->whereNumber('record');
    Route::get('/salary-payments/preview', 'previewSalaryPayment');
    Route::post('/salary-payments', 'recordSalaryPayment');
});

// Catalog forms and audited branch stock writes.
Route::prefix('v1')->middleware(['web', 'auth:web'])->controller(ServicesInventoryController::class)->group(function (): void {
    Route::get('/services/create', 'serviceForm');
    Route::get('/services/categories', 'categories');
    Route::post('/services/categories', 'saveCategory');
    Route::patch('/services/categories/{category}', 'saveCategory')->whereNumber('category');
    Route::delete('/services/categories/{category}', 'deleteCategory')->whereNumber('category');
    Route::get('/services/{service}', 'serviceForm')->whereNumber('service');
    Route::post('/services', 'saveService');
    Route::patch('/services/{service}', 'saveService')->whereNumber('service');
    Route::post('/services/{service}/activate', 'activateService')->whereNumber('service');
    Route::post('/services/{service}/deactivate', 'deactivateService')->whereNumber('service');
    Route::get('/products/{product}', 'productForm')->whereNumber('product');
    Route::post('/products', 'saveProduct');
    Route::patch('/products/{product}', 'saveProduct')->whereNumber('product');
    Route::post('/products/{product}/receive', 'receive')->whereNumber('product');
    Route::post('/products/{product}/adjust', 'adjust')->whereNumber('product');
    Route::post('/products/{product}/add-quantity', 'addQuantity')->whereNumber('product');
});

// Salon configuration, chair management, and the signed-in admin profile.
Route::prefix('v1')->middleware(['web', 'auth:web'])->controller(SalonSettingsController::class)->group(function (): void {
    Route::get('/salon/profile', 'profile');
    Route::patch('/salon/profile', 'updateProfile');
    Route::post('/salon/profile/logo', 'uploadLogo');
    Route::patch('/salon/theme', 'updateTheme');
    Route::get('/salon/chairs/{chair}', 'chair')->whereNumber('chair');
    Route::post('/salon/chairs', 'saveChair');
    Route::patch('/salon/chairs/{chair}', 'saveChair')->whereNumber('chair');
    Route::post('/salon/chairs/{chair}/deactivate', 'deactivateChair')->whereNumber('chair');
    Route::get('/salon/opening-hours', 'openingHours');
    Route::put('/salon/opening-hours', 'saveOpeningHours');
    Route::get('/salon/closures/{closure}', 'showClosure')->whereNumber('closure');
    Route::post('/salon/closures', 'saveClosure');
    Route::patch('/salon/closures/{closure}', 'saveClosure')->whereNumber('closure');
    Route::delete('/salon/closures/{closure}', 'removeClosure')->whereNumber('closure');
});

// Super Admin portal, including salon onboarding and subscription changes.
Route::prefix('v1/platform')->middleware(['web', 'auth:web'])->group(function (): void {
    Route::get('/dashboard', [SuperAdminController::class, 'dashboard']);
    Route::get('/salons', [SuperAdminController::class, 'registeredSalons']);
    Route::get('/salons/create', [SuperAdminController::class, 'form']);
    Route::post('/salons', [SuperAdminController::class, 'store']);
    Route::get('/salons/{salon}', [SuperAdminController::class, 'salonDetails'])->whereNumber('salon');
    Route::patch('/salons/{salon}', [SuperAdminController::class, 'updateSalon'])->whereNumber('salon');
    Route::patch('/salons/{salon}/owner-password', [SuperAdminController::class, 'changeOwnerPassword'])->whereNumber('salon');
    Route::get('/salons/{salon}/renew', [SuperAdminController::class, 'subscriptionForm'])->whereNumber('salon');
    Route::post('/salons/{salon}/renew', [SuperAdminController::class, 'renew'])->whereNumber('salon');
});

// Browser session authentication endpoints.
Route::prefix('v1/auth')->middleware('web')->group(function (): void {
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1');

    Route::middleware('auth:web')->group(function (): void {
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);
    });
});
