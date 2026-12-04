<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\Attendance;
use App\Models\DailyClosing;
use App\Models\Employee;
use App\Models\EmployeeLeave;
use App\Models\SalaryPayment;
use App\Models\SalaryRate;
use App\Models\Salon;
use App\Models\Shift;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;

/** Writes staff, schedules, leave, salary, and receptionist credentials. */
class EmployeesHrController extends Controller
{
    private const SALARY = ['required', 'numeric', 'regex:/^\d{1,10}(\.\d{1,2})?$/', 'gt:0'];

    private const ROLES = ['stylist', 'barber', 'receptionist'];

    // Employee deactivation.
    public function deactivateEmployee(Request $request, int $employee): JsonResponse
    {
        $admin = $this->admin($request);
        $record = Employee::resolveConnection()->transaction(function () use ($admin, $employee): Employee {
            Salon::query()->lockForUpdate()->findOrFail($admin->salon_id);
            $record = $this->employees($admin)->lockForUpdate()->findOrFail($employee);
            abort_if(
                $this->employeeAppointments($employee)
                    ->where('ends_at', '>', $this->businessDate($admin))
                    ->exists()
                || Ticket::where('employee_id', $employee)->where('status', 'open')->exists(),
                409,
                'Resolve this employee’s appointments and open tickets first.',
            );
            $record->forceFill(['active' => false])->save();
            if ($record->user_id !== null) {
                $login = User::where('salon_id', $admin->salon_id)
                    ->where('branch_id', $admin->branch_id)
                    ->findOrFail($record->user_id);
                $login->forceFill(['role' => 'disabled', 'remember_token' => null])->save();
            }

            return $record;
        });

        return response()->json([
            'data' => $record,
        ]);
    }

    public function activateEmployee(Request $request, int $employee): JsonResponse
    {
        $admin = $this->admin($request);
        $record = Employee::resolveConnection()->transaction(function () use ($admin, $employee): Employee {
            Salon::query()->lockForUpdate()->findOrFail($admin->salon_id);
            $record = $this->employees($admin)->lockForUpdate()->findOrFail($employee);
            $record->forceFill(['active' => true])->save();

            return $record->refresh();
        });

        return response()->json(['data' => $record]);
    }

    // Leave status changes.
    public function approveLeave(Request $request, int $record): JsonResponse
    {
        return $this->changeLeaveStatus($request, $record, 'approved');
    }

    public function cancelLeave(Request $request, int $record): JsonResponse
    {
        return $this->changeLeaveStatus($request, $record, 'cancelled');
    }

    private function changeLeaveStatus(Request $request, int $id, string $status): JsonResponse
    {
        $admin = $this->admin($request);
        $record = EmployeeLeave::resolveConnection()->transaction(function () use ($admin, $id, $status): EmployeeLeave {
            Salon::query()->lockForUpdate()->findOrFail($admin->salon_id);
            $record = $this->scoped(EmployeeLeave::query(), $admin)->lockForUpdate()->findOrFail($id);
            if ($record->status === $status) {
                return $record;
            }
            abort_unless(
                $record->status === 'pending' || ($status === 'cancelled' && $record->status === 'approved'),
                409,
                'This leave cannot be changed from its current status.',
            );
            if ($status === 'approved') {
                abort_if(
                    $this->employeeAppointments($record->employee_id)
                        ->where('starts_at', '<', $record->ends_at)
                        ->where('ends_at', '>', $record->starts_at)
                        ->exists(),
                    409,
                    'Resolve overlapping appointments before approving this leave.',
                );
            }
            $record->forceFill(['status' => $status])->save();

            return $record;
        });

        return response()->json([
            'data' => $record,
        ]);
    }

    // Employee form data and updates.
    public function employeeOptions(Request $request): JsonResponse
    {
        $admin = $this->admin($request);
        $input = $request->validate(['attendance_date' => ['sometimes', 'date_format:Y-m-d']]);
        $attendance = isset($input['attendance_date'])
            ? $this->scoped(Attendance::query(), $admin)->where('business_date', $input['attendance_date'])
                ->get(['id', 'employee_id', 'status'])->keyBy('employee_id')
            : null;

        return response()->json([
            'data' => [
                'roles' => self::ROLES,
                'attendance_by_employee' => $attendance,
                'today' => $this->businessDate($admin),
                'currency' => Salon::findOrFail($admin->salon_id)->currency,
                'employees' => $this->employees($admin)
                    ->where('active', true)
                    ->orderBy('name')
                    ->get(['id', 'name', 'role']),
            ],
        ]);
    }

    public function employeeForm(Request $request, int $employee): JsonResponse
    {
        $admin = $this->admin($request);
        $record = $this->employees($admin)->findOrFail($employee);
        $rate = $this->rate($record, $this->businessDate($admin));

        return response()->json([
            'data' => $record->toArray() + [
                'login_username' => $record->user_id === null ? null : User::whereKey($record->user_id)->value('username'),
                'fixed_monthly_salary' => $rate?->amount, 'today' => $this->businessDate($admin),
                'currency' => Salon::findOrFail($admin->salon_id)->currency],
        ]);
    }

    public function saveEmployee(Request $request, ?int $employee = null): JsonResponse
    {
        $admin = $this->admin($request);
        $input = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'phone' => ['required', 'string', 'regex:/^\+?[0-9][0-9 ()-]{6,29}$/'],
            'role' => ['required', Rule::in(self::ROLES)],
            'fixed_monthly_salary' => $employee === null ? self::SALARY : ['prohibited'],
        ]);
        $record = Employee::resolveConnection()->transaction(function () use ($admin, $input, $employee): Employee {
            $record = $employee === null ? new Employee : $this->employees($admin)->lockForUpdate()->findOrFail($employee);
            if ($record->user_id !== null && $input['role'] !== 'receptionist') {
                $this->invalid('role', 'Remove the receptionist login before changing this employee’s role.');
            }
            $record->fill($input + ['salon_id' => $admin->salon_id, 'branch_id' => $admin->branch_id])->save();
            if ($employee === null) {
                SalaryRate::create([
                    'employee_id' => $record->id,
                    'amount' => $input['fixed_monthly_salary'],
                    'effective_date' => $this->businessDate($admin),
                    'actor_id' => $admin->id,
                ]);
            } elseif ($record->user_id !== null) {
                User::whereKey($record->user_id)
                    ->where('role', 'receptionist')
                    ->where('salon_id', $admin->salon_id)
                    ->where('branch_id', $admin->branch_id)
                    ->update(['name' => $record->name, 'phone' => $record->phone]);
            }

            return $record;
        });

        return response()->json([
            'data' => $record,
        ], $employee === null ? 201 : 200);
    }

    // Effective-dated salary rates.
    public function updateSalary(Request $request, int $employee): JsonResponse
    {
        $admin = $this->admin($request);
        $input = $request->validate([
            'amount' => self::SALARY,
            'effective_date' => ['required', 'date_format:Y-m-d', 'after_or_equal:'.$this->businessDate($admin)],
        ]);
        $rate = SalaryRate::resolveConnection()->transaction(function () use ($admin, $employee, $input): SalaryRate {
            $record = $this->employees($admin)->lockForUpdate()->findOrFail($employee);
            if (SalaryRate::where('employee_id', $record->id)->where('effective_date', $input['effective_date'])->exists()) {
                $this->invalid('effective_date', 'A salary rate already starts on this date.');
            }

            return SalaryRate::create($input + ['employee_id' => $record->id, 'actor_id' => $admin->id]);
        });

        return response()->json([
            'data' => $rate,
        ], 201);
    }

    // Shift scheduling.
    public function shiftForm(Request $request, int $record): JsonResponse
    {
        return response()->json([
            'data' => $this->scoped(Shift::query(), $this->admin($request))->findOrFail($record),
        ]);
    }

    public function saveShift(Request $request, ?int $record = null): JsonResponse
    {
        $admin = $this->admin($request);
        $input = $request->validate([
            'employee_id' => ['required', 'integer'],
            'business_date' => ['required', 'date_format:Y-m-d'],
            'start_time' => ['nullable', 'date_format:H:i'],
            'end_time' => ['nullable', 'date_format:H:i'],
            'is_day_off' => ['required', 'boolean'],
        ]);
        if ($input['is_day_off']) {
            $input['start_time'] = $input['end_time'] = null;
        } elseif (! isset($input['start_time'], $input['end_time']) || $input['start_time'] >= $input['end_time']) {
            $this->invalid('end_time', 'Enter an end time after the start time.');
        }

        return $this->saveScheduleRecord(Shift::class, $admin, $input, $record);
    }

    // Attendance.
    public function attendanceForm(Request $request, int $record): JsonResponse
    {
        $admin = $this->admin($request);
        $attendance = $this->scoped(Attendance::query(), $admin)->findOrFail($record);
        $employee = $this->employees($admin)->findOrFail($attendance->employee_id);

        return response()->json([
            'data' => $attendance->toArray() + ['employee_name' => $employee->name, 'employee_role' => $employee->role],
        ]);
    }

    public function saveAttendance(Request $request, ?int $record = null): JsonResponse
    {
        $admin = $this->admin($request);
        $input = $request->validate([
            'employee_id' => ['required', 'integer'],
            'business_date' => ['required', 'date_format:Y-m-d', 'before_or_equal:'.$this->businessDate($admin)],
            'status' => ['required', 'in:present,absent,late,leave'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        return $this->saveScheduleRecord(Attendance::class, $admin, $input, $record);
    }

    public function saveBulkAttendance(Request $request): JsonResponse
    {
        $admin = $this->admin($request);
        $input = $request->validate([
            'entries' => ['required', 'array', 'list', 'min:1'],
            'entries.*' => ['required', 'array:employee_id,status'],
            'entries.*.employee_id' => ['required', 'integer', 'min:1', 'distinct'],
            'entries.*.status' => ['required', 'in:present,absent,leave'],
            'business_date' => ['required', 'date_format:Y-m-d', 'before_or_equal:'.$this->businessDate($admin)],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        $statuses = array_column($input['entries'], 'status', 'employee_id');
        unset($input['entries']);
        $count = Employee::resolveConnection()->transaction(function () use ($admin, $input, $statuses): int {
            $employees = $this->employees($admin)->where('active', true)->whereKey(array_keys($statuses))
                ->orderBy('id')->lockForUpdate()->get(['id', 'name']);
            if ($employees->count() !== count($statuses)) {
                $this->invalid('entries', 'Select active employees from your branch.');
            }

            $existing = Attendance::whereIn('employee_id', $employees->modelKeys())
                ->where('business_date', $input['business_date'])->first();
            if ($existing) {
                $employee = $employees->firstWhere('id', $existing->employee_id);
                $this->invalid('entries', "Attendance already exists for {$employee->name} on this date. Edit it in the register.");
            }

            foreach ($employees as $employee) {
                Attendance::create($input + ['employee_id' => $employee->id, 'status' => $statuses[$employee->id]]);
            }

            return $employees->count();
        });

        return response()->json(['data' => ['count' => $count]], 201);
    }

    // Leave forms.
    public function leaveForm(Request $request, int $record): JsonResponse
    {
        return response()->json([
            'data' => $this->scoped(EmployeeLeave::query(), $this->admin($request))->findOrFail($record),
        ]);
    }

    public function saveLeave(Request $request, ?int $record = null): JsonResponse
    {
        $admin = $this->admin($request);
        $input = $request->validate([
            'employee_id' => ['required', 'integer'],
            'starts_at' => ['required', 'date_format:Y-m-d\TH:i'],
            'ends_at' => ['required', 'date_format:Y-m-d\TH:i', 'after:starts_at'],
            'reason' => ['nullable', 'string', 'max:500'],
        ]);
        foreach (['starts_at', 'ends_at'] as $field) {
            $input[$field] = str_replace('T', ' ', $input[$field]).':00';
        }

        return $this->saveScheduleRecord(EmployeeLeave::class, $admin, $input, $record);
    }

    // Salary payment preview and recording.
    public function previewSalaryPayment(Request $request): JsonResponse
    {
        $admin = $this->admin($request);
        $input = $request->validate($this->paymentPeriodRules($admin));
        $employee = $this->employees($admin)->findOrFail($input['employee_id']);
        $rate = $this->rateForMonth($employee, $input['salary_month'], $admin);

        return response()->json([
            'data' => [
                'employee_id' => $employee->id,
                'salary_month' => $input['salary_month'],
                'amount' => $rate->amount,
            ],
        ]);
    }

    public function recordSalaryPayment(Request $request): JsonResponse
    {
        $admin = $this->admin($request);
        $input = $request->validate($this->paymentPeriodRules($admin) + [
            'payment_method' => ['required', 'in:cash,bank_transfer'],
            'drawer_cash' => ['sometimes', 'boolean'],
            'reference' => ['nullable', 'string', 'max:120'],
        ]);
        $drawer = (bool) ($input['drawer_cash'] ?? false);
        if ($drawer && $input['payment_method'] !== 'cash') {
            $this->invalid('drawer_cash', 'Drawer cash is available only for cash payments.');
        }
        $payment = SalaryPayment::resolveConnection()->transaction(function () use ($admin, $input, $drawer): SalaryPayment {
            if ($drawer) {
                Salon::query()->lockForUpdate()->findOrFail($admin->salon_id);
                DailyClosing::ensureDayOpen($admin->branch_id, $this->businessDate($admin));
            }
            $employee = $this->employees($admin)->lockForUpdate()->findOrFail($input['employee_id']);
            $prior = SalaryPayment::where('employee_id', $employee->id)
                ->where('salary_month', $input['salary_month'])
                ->first();
            if ($prior) {
                abort(409, 'Salary is already paid for this month.');
            }
            $rate = $this->rateForMonth($employee, $input['salary_month'], $admin);

            return SalaryPayment::create(array_merge($input, [
                'salary_rate_id' => $rate->id,
                'amount' => $rate->amount, 'drawer_cash' => $drawer,
                'actor_id' => $admin->id,
                'paid_at' => now(),
            ]));
        });

        return response()->json([
            'data' => $payment,
        ], 201);
    }

    // Receptionist credentials.
    public function resetReceptionistPassword(Request $request, int $employee): JsonResponse
    {
        $admin = $this->admin($request);
        Employee::resolveConnection()->transaction(function () use ($request, $admin, $employee): void {
            $record = $this->employees($admin)
                ->where('role', 'receptionist')
                ->where('active', true)
                ->lockForUpdate()
                ->findOrFail($employee);
            $email = $request->input('email');
            if (is_string($email)) {
                $request->merge(['email' => strtolower(trim($email))]);
            }
            $username = $request->input('username');
            if (is_string($username)) {
                $request->merge(['username' => strtolower(trim($username))]);
            }
            $usernameRule = ['required', 'string', 'min:3', 'max:80'];
            $usernameRule[] = $record->user_id === null
                ? 'unique:users,username'
                : Rule::unique('users', 'username')->ignore($record->user_id);
            $input = $request->validate([
                'email' => $record->user_id === null ? ['required', 'email', 'max:255', 'unique:users,email'] : ['prohibited'],
                'username' => $usernameRule,
                'new_password' => [
                    'bail',
                    'required',
                    'string',
                    'confirmed',
                    Password::min(8),
                    function ($attribute, $value, $fail): void {
                        if (strlen($value) > 72 || str_contains($value, "\0")) {
                            $fail('The password must be at most 72 bytes and cannot contain a null character.');
                        }
                    },
                ],
            ]);
            $login = $record->user_id === null
                ? new User
                : User::whereIn('role', ['receptionist', 'disabled'])
                    ->where('salon_id', $admin->salon_id)
                    ->where('branch_id', $admin->branch_id)
                    ->lockForUpdate()
                    ->findOrFail($record->user_id);
            if (! $login->exists) {
                $login->forceFill([
                    'email' => $input['email'],
                    'role' => 'receptionist', 'salon_id' => $admin->salon_id,
                    'branch_id' => $admin->branch_id,
                    'name' => $record->name, 'phone' => $record->phone,
                ]);
            }
            $login->forceFill([
                'username' => $input['username'], 'role' => 'receptionist',
                'password' => $input['new_password'], 'remember_token' => null,
            ])->save();
            $record->forceFill(['user_id' => $login->id])->save();
        });

        return response()->json(['message' => 'Receptionist password saved.']);
    }

    /** Apply branch scoping and conflict checks before saving an employee schedule record. */
    private function saveScheduleRecord(string $model, User $admin, array $input, ?int $id): JsonResponse
    {
        $record = Employee::resolveConnection()->transaction(function () use ($model, $admin, $input, $id): Model {
            if ($model === Shift::class) {
                Salon::query()->lockForUpdate()->findOrFail($admin->salon_id);
            }
            $employee = $this->employees($admin)->lockForUpdate()->findOrFail($input['employee_id']);
            if ($model === Shift::class) {
                $date = $input['business_date'];
                $appointments = $this->employeeAppointments($input['employee_id'])->whereDate('starts_at', $date);
                if (! $input['is_day_off']) {
                    $appointments->where(fn ($query) => $query->where('starts_at', '<', "$date ".$input['start_time'].':00')
                        ->orWhere('ends_at', '>', "$date ".$input['end_time'].':00'));
                }
                abort_if($appointments->exists(), 409, 'Resolve appointments outside the proposed shift first.');
            }
            $record = $id === null ? new $model : $this->scoped($model::query(), $admin)->lockForUpdate()->findOrFail($id);
            if ($record->exists && (int) $record->employee_id !== $employee->id) {
                $this->invalid('employee_id', 'This record belongs to a different employee.');
            }
            $existing = $model::where('employee_id', $employee->id)->whereKeyNot($record->id ?? 0);
            if ($model === EmployeeLeave::class) {
                if ($record->exists && $record->status !== 'pending') {
                    $this->invalid('starts_at', 'Only pending leave can be edited.');
                }
                $conflict = $existing->whereIn('status', ['pending', 'approved'])
                    ->where('starts_at', '<', $input['ends_at'])
                    ->where('ends_at', '>', $input['starts_at'])
                    ->exists();
                if ($conflict) {
                    $this->invalid('starts_at', 'Leave already overlaps this period.');
                }
            } elseif ($duplicate = $existing->where('business_date', $input['business_date'])->first()) {
                throw new HttpResponseException(response()->json([
                    'message' => 'A record already exists for this employee and date.',
                    'data' => ['existing_id' => $duplicate->id],
                ], 409));
            }
            $record->fill($input)->save();

            return $record->refresh();
        });

        return response()->json([
            'data' => $record,
        ], $id === null ? 201 : 200);
    }

    // Salary lookup, branch scope, and response helpers.
    private function paymentPeriodRules(User $admin): array
    {
        return [
            'employee_id' => ['required', 'integer'],
            'salary_month' => ['required', 'date_format:Y-m', 'before_or_equal:'.substr($this->businessDate($admin), 0, 7)],
        ];
    }

    private function rateForMonth(Employee $employee, string $month, User $admin): SalaryRate
    {
        $monthEnd = Carbon::parse($month.'-01')->endOfMonth()->toDateString();
        $rate = $this->rate($employee, min($monthEnd, $this->businessDate($admin)));

        return $rate ?? $this->invalid('salary_month', 'There is no effective salary rate for this month.');
    }

    private function rate(Employee $employee, string $date): ?SalaryRate
    {
        return SalaryRate::where('employee_id', $employee->id)->where('effective_date', '<=', $date)
            ->orderByDesc('effective_date')
            ->first();
    }

    private function businessDate(User $admin): string
    {
        return today(Salon::findOrFail($admin->salon_id)->timezone ?? config('app.timezone'))->toDateString();
    }

    private function scoped(Builder $query, User $admin): Builder
    {
        return $query->whereIn('employee_id', $this->employees($admin)->select('id'));
    }

    private function employees(User $admin): Builder
    {
        return Employee::where('salon_id', $admin->salon_id)->where('branch_id', $admin->branch_id);
    }

    private function employeeAppointments(int $employee): Builder
    {
        return Appointment::where('employee_id', $employee)->whereIn('status', ['confirmed', 'checked_in']);
    }

    private function admin(Request $request): User
    {
        $user = $request->user();
        abort_unless($user->role === 'salon_admin' && $user->salon_id !== null && $user->branch_id !== null, 403);

        return $user;
    }

    private function invalid(string $field, string $message): never
    {
        throw ValidationException::withMessages([$field => $message]);
    }
}
