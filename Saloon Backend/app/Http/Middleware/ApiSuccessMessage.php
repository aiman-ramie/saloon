<?php

namespace App\Http\Middleware;

use App\Http\ApiErrorResponse;
use Closure;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** Adds user-facing confirmation messages while preserving the response data. */
class ApiSuccessMessage
{
    private const MESSAGES = [
        'login' => 'Signed in successfully.',
        'logout' => 'Signed out successfully.',
        'store' => 'Salon, owner account, and subscription created.',
        'renew' => 'Subscription renewal saved.',
        'upgrade' => 'Subscription package upgraded.',
        'saveExpense' => ['Expense draft created.', 'Expense draft updated.'],
        'finalizeExpense' => 'Expense finalized.',
        'deleteExpense' => 'Expense draft deleted.',
        'correctExpense' => 'Expense amount corrected.',
        'saveOpeningFloat' => 'Opening cash balance saved.',
        'closeDay' => 'Cash drawer closed for the selected business date.',
        'saveCustomer' => ['Customer added.', 'Customer details updated.'],
        'saveAppointment' => ['Appointment booked.', 'Appointment updated.'],
        'cancelAppointment' => 'Appointment cancelled.',
        'checkIn' => 'Customer checked in.',
        'updateReminder' => 'Reminder outcome saved.',
        'walkIn' => 'Walk-in added to the queue.',
        'assignService' => 'Services and chair assigned. The ticket is open.',
        'leftWithoutService' => 'Visit marked Left Without Service.',
        'completeItem' => 'Service marked complete.',
        'checkout' => 'Payment recorded and invoice issued.',
        'saveEmployee' => ['Employee added.', 'Employee details updated.'],
        'deactivateEmployee' => 'Employee deactivated.',
        'updateSalary' => 'Salary rate saved with its effective date.',
        'resetReceptionistPassword' => 'Receptionist password saved.',
        'saveShift' => ['Shift assigned.', 'Shift updated.'],
        'saveAttendance' => ['Attendance recorded.', 'Attendance updated.'],
        'saveLeave' => ['Leave request added.', 'Leave request updated.'],
        'approveLeave' => 'Leave approved.',
        'cancelLeave' => 'Leave cancelled.',
        'recordSalaryPayment' => 'Salary payment recorded.',
        'saveService' => ['Service created.', 'Service updated.'],
        'saveCategory' => ['Service category added.', 'Service category renamed.'],
        'deleteCategory' => 'Service category deleted.',
        'activateService' => 'Service is available for booking.',
        'deactivateService' => 'Service deactivated.',
        'saveProduct' => ['Product added.', 'Product details updated.'],
        'receive' => 'Stock receipt recorded and inventory updated.',
        'adjust' => 'Stock correction recorded.',
        'addQuantity' => 'Quantity added to stock.',
        'updateProfile' => 'Salon profile updated.',
        'uploadLogo' => 'Salon logo uploaded.',
        'saveChair' => ['Chair added.', 'Chair details updated.'],
        'deactivateChair' => 'Chair deactivated.',
        'saveOpeningHours' => 'Opening hours saved.',
        'saveClosure' => ['Closure added.', 'Closure updated.'],
        'removeClosure' => 'Closure removed.',
    ];

    public function handle(Request $request, Closure $next): Response
    {
        if (! $request->is('api/v1/*')) {
            return $next($request);
        }

        // Browser requests without an Accept header still receive JSON from authentication.
        if (! $request->expectsJson()) {
            $request->headers->set('Accept', 'application/json');
        }
        $response = $next($request);
        if ($response->getStatusCode() >= 400) {
            return ApiErrorResponse::format($response, $request);
        }
        if (! $response instanceof JsonResponse || ! $response->isSuccessful()) {
            return $response;
        }

        $payload = $response->getData();
        if (! is_object($payload)) {
            return $response;
        }
        $message = self::MESSAGES[$request->route()?->getActionMethod()] ?? 'Data loaded successfully.';
        if (is_array($message)) {
            $message = $message[$request->isMethod('POST') ? 0 : 1];
        }
        $response->setData(['success' => true, 'message' => $payload->message ?? $message] + (array) $payload);

        return $response;
    }
}
