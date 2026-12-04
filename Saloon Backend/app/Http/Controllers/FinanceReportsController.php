<?php

namespace App\Http\Controllers;

use App\Models\Branch;
use App\Models\DailyClosing;
use App\Models\Expense;
use App\Models\ExpenseCorrection;
use App\Models\Invoice;
use App\Models\OpeningFloat;
use App\Models\Refund;
use App\Models\SalaryPayment;
use App\Models\Salon;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/** Handles expense, refund, and cash-closing actions. */
class FinanceReportsController extends Controller
{
    private const AMOUNT = ['required', 'numeric', 'regex:/^\d{1,10}(\.\d{1,2})?$/', 'gt:0'];

    private const CASH = ['required', 'regex:/^\d{1,12}(\.\d{1,2})?$/'];

    private const CATEGORIES = ['rent', 'utilities', 'laundry', 'supplies', 'maintenance', 'other'];

    private const PAYMENT_METHODS = ['cash', 'bank_transfer'];

    // Invoice refunds.
    // Expense forms and draft lifecycle.
    public function expenseOptions(Request $request): JsonResponse
    {
        $user = $this->admin($request);

        return response()->json([
            'data' => [
                'categories' => self::CATEGORIES, 'payment_methods' => self::PAYMENT_METHODS,
                'business_date' => today($this->timezone($user))->toDateString(),
                'can_set_opening_float' => ! $this->closings($user)->exists()
                    && ! OpeningFloat::where('branch_id', $user->branch_id)->exists(),
                'currency' => Salon::findOrFail($user->salon_id)->currency,
            ],
        ]);
    }

    public function expenseDetail(Request $request, int $expense): JsonResponse
    {
        $user = $this->admin($request);
        $record = $this->expenses($user)->findOrFail($expense);

        return response()->json([
            'data' => $record->toArray() + [
                'currency' => Salon::findOrFail($user->salon_id)->currency,
                'corrections' => ExpenseCorrection::query()->where('expense_corrections.expense_id', $record->id)
                    ->leftJoin('users', 'users.id', '=', 'expense_corrections.actor_id')
                    ->orderBy('expense_corrections.id')->get(['expense_corrections.*', 'users.name as actor']),
            ],
        ]);
    }

    public function saveExpense(Request $request, ?int $expense = null): JsonResponse
    {
        $user = $this->admin($request);
        $input = $request->validate([
            'expense_date' => $this->dateRules($user),
            'category' => ['required', Rule::in(self::CATEGORIES)],
            'title' => ['required', 'string', 'max:160'],
            'amount' => self::AMOUNT,
            'payment_method' => ['required', Rule::in(self::PAYMENT_METHODS)],
        ]);
        $record = Expense::resolveConnection()->transaction(function () use ($user, $expense, $input): Expense {
            $this->lockSalon($user);
            $record = $expense === null ? new Expense : $this->expenses($user)->findOrFail($expense);
            abort_if($record->exists && $record->status !== 'draft', 409, 'Only draft expenses can be edited.');
            DailyClosing::ensureDayOpen($user->branch_id, $input['expense_date']);
            $record->fill($input + ['branch_id' => $user->branch_id, 'actor_id' => $user->id, 'status' => 'draft'])->save();

            return $record->refresh();
        });

        return response()->json([
            'data' => $record,
        ], $expense === null ? 201 : 200);
    }

    public function finalizeExpense(Request $request, int $expense): JsonResponse
    {
        $user = $this->admin($request);
        $record = Expense::resolveConnection()->transaction(function () use ($user, $expense): Expense {
            $this->lockSalon($user);
            $record = $this->expenses($user)->findOrFail($expense);
            if ($record->status === 'draft') {
                DailyClosing::ensureDayOpen($user->branch_id, $record->expense_date);
                $record->update(['status' => 'finalized']);
            }

            return $record;
        });

        return response()->json([
            'data' => $record,
        ]);
    }

    public function deleteExpense(Request $request, int $expense): JsonResponse
    {
        $user = $this->admin($request);
        Expense::resolveConnection()->transaction(function () use ($user, $expense): void {
            $this->lockSalon($user);
            $record = $this->expenses($user)->findOrFail($expense);
            abort_unless($record->status === 'draft', 409, 'Only draft expenses can be deleted.');
            $record->delete();
        });

        return response()->json([
            'data' => null,
        ]);
    }

    public function correctExpense(Request $request, int $expense): JsonResponse
    {
        $user = $this->admin($request);
        $input = $request->validate(['amount' => self::AMOUNT, 'reason' => ['required', 'string', 'max:500']]);
        $result = Expense::resolveConnection()->transaction(function () use ($user, $expense, $input): array {
            $this->lockSalon($user);
            $record = $this->expenses($user)->findOrFail($expense);
            abort_unless($record->status === 'finalized', 409, 'Finalize the expense before recording a correction.');
            DailyClosing::ensureDayOpen($user->branch_id, $record->expense_date);
            if ($this->minorUnits($record->amount) === $this->minorUnits($input['amount'])) {
                $this->invalid('amount', 'Enter an amount different from the current amount.');
            }
            $correction = ExpenseCorrection::create([
                'expense_id' => $record->id, 'actor_id' => $user->id,
                'old_amount' => $record->amount, 'new_amount' => $input['amount'], 'reason' => $input['reason'],
            ]);
            $record->update(['amount' => $input['amount']]);

            return ['expense' => $record, 'correction' => $correction];
        });

        return response()->json([
            'data' => $result,
        ], 201);
    }

    // Cash drawer opening and daily closing.
    public function saveOpeningFloat(Request $request): JsonResponse
    {
        $user = $this->admin($request);
        $input = $request->validate(['business_date' => $this->dateRules($user), 'opening_cash' => self::CASH]);
        $record = OpeningFloat::resolveConnection()->transaction(function () use ($user, $input): OpeningFloat {
            $this->lockSalon($user);
            abort_if($this->closings($user)
                ->exists() || OpeningFloat::where('branch_id', $user->branch_id)
                ->exists(),
                409, 'The initial opening float has already been set or the drawer has been closed.');

            return OpeningFloat::create($input + ['branch_id' => $user->branch_id, 'actor_id' => $user->id]);
        });

        return response()->json([
            'data' => $record,
        ], 201);
    }

    public function closingPreview(Request $request): JsonResponse
    {
        $user = $this->admin($request);
        $input = $request->validate(['business_date' => $this->dateRules($user), 'counted_cash' => ['sometimes', ...self::CASH]]);
        $result = DailyClosing::resolveConnection()->transaction(function () use ($user, $input): array {
            $this->lockSalon($user);
            DailyClosing::ensureDayOpen($user->branch_id, $input['business_date']);

            return $this->closingAmounts($user, $input['business_date'], $input['counted_cash'] ?? null);
        });

        return response()->json([
            'data' => $result,
        ]);
    }

    public function closeDay(Request $request): JsonResponse
    {
        $user = $this->admin($request);
        $input = $request->validate([
            'business_date' => $this->dateRules($user), 'counted_cash' => self::CASH,
            'closing_notes' => ['nullable', 'string', 'max:1000'],
        ]);
        $result = DailyClosing::resolveConnection()->transaction(function () use ($user, $input): DailyClosing {
            $this->lockSalon($user);
            DailyClosing::ensureDayOpen($user->branch_id, $input['business_date']);
            $amounts = $this->closingAmounts($user, $input['business_date'], $input['counted_cash']);
            if ($amounts['variance'] !== '0.00' && trim($input['closing_notes'] ?? '') === '') {
                $this->invalid('closing_notes', 'Enter a note explaining the cash variance.');
            }

            return DailyClosing::create($amounts + [
                'branch_id' => $user->branch_id, 'actor_id' => $user->id, 'closing_notes' => $input['closing_notes'] ?? null,
            ]);
        });

        return response()->json([
            'data' => $result,
        ], 201);
    }

    public function closingDetail(Request $request, int $closing): JsonResponse
    {
        $user = $this->admin($request);
        $record = $this->closings($user)->leftJoin('users', 'users.id', '=', 'daily_closings.actor_id')
            ->findOrFail($closing, ['daily_closings.*', 'users.name as actor']);

        return response()->json([
            'data' => $record->toArray() + ['currency' => Salon::findOrFail($user->salon_id)->currency],
        ]);
    }

    // Cash reconciliation and ledger totals.
    private function closingAmounts(User $user, string $date, string|int|float|null $counted): array
    {
        $previous = $this->closings($user)
            ->where('business_date', '<', $date)
            ->orderByDesc('business_date')
            ->first();
        $float = OpeningFloat::where('branch_id', $user->branch_id)->first();
        abort_if(! $previous && $float && $float->business_date > $date, 409, 'This day precedes the initial opening float.');
        $firstUnclosedDate = $previous ? Carbon::parse($previous->business_date)->addDay()->toDateString() : null;
        [$payments, $expenses, $salary, $refunds] = $this->cashTotals($user, $date, Carbon::parse($date)
            ->addDay()
            ->toDateString());
        $opening = $this->minorUnits($previous?->counted_cash ?? $float?->opening_cash ?? '0');
        if ($firstUnclosedDate !== $date) {
            [$earlierPayments, $earlierExpenses, $earlierSalary, $earlierRefunds] = $this->cashTotals($user, $firstUnclosedDate, $date);
            $opening += $earlierPayments - $earlierExpenses - $earlierSalary - $earlierRefunds;
        }
        $expected = $opening + $payments - $expenses - $salary - $refunds;
        $countedMinor = $counted === null ? null : $this->minorUnits($counted);
        $variance = $countedMinor === null ? null : $countedMinor - $expected;
        foreach ([$opening, $payments, $expenses, $salary, $refunds, $expected, $variance ?? 0] as $value) {
            abort_if(abs($value) > 99999999999999, 422, 'The cash total exceeds the supported amount.');
        }

        return [
            'business_date' => $date,
            'opening_cash' => $this->money($opening),
            'cash_payments' => $this->money($payments),
            'cash_refunds' => $this->money($refunds),
            'cash_expenses' => $this->money($expenses),
            'cash_salary_payments' => $this->money($salary),
            'expected_cash' => $this->money($expected),
            'counted_cash' => $countedMinor === null ? null : $this->money($countedMinor),
            'variance' => $variance === null ? null : $this->money($variance),
        ];
    }

    /** Calculate cash receipts, expenses, drawer salary payouts, and refunds for an exclusive end date. */
    private function cashTotals(User $user, ?string $from, string $until): array
    {
        $payments = Invoice::query()->join('tickets', 'tickets.id', '=', 'invoices.ticket_id')
            ->join('visits', 'visits.id', '=', 'tickets.visit_id')->where('visits.branch_id', $user->branch_id)
            ->where('invoices.payment_method', 'cash')->where('invoices.business_date', '<', $until);
        $expenses = $this->expenses($user)->where('status', 'finalized')->where('payment_method', 'cash')
            ->where('expense_date', '<', $until);
        $refunds = Refund::query()->toBase()->join('invoices', 'invoices.id', '=', 'refunds.invoice_id')
            ->join('tickets', 'tickets.id', '=', 'invoices.ticket_id')->join('visits', 'visits.id', '=', 'tickets.visit_id')
            ->where('visits.branch_id', $user->branch_id)->where('invoices.payment_method', 'cash')
            ->where('refunds.business_date', '<', $until);
        $timezone = $this->timezone($user);
        $salary = SalaryPayment::query()->join('employees', 'employees.id', '=', 'salary_payments.employee_id')
            ->where('employees.branch_id', $user->branch_id)->where('salary_payments.drawer_cash', true)
            ->where('salary_payments.paid_at', '<', Carbon::parse($until, $timezone)->setTimezone(config('app.timezone')));
        if ($from !== null) {
            $payments->where('invoices.business_date', '>=', $from);
            $expenses->where('expense_date', '>=', $from);
            $refunds->where('refunds.business_date', '>=', $from);
            $salary->where('salary_payments.paid_at', '>=', Carbon::parse($from, $timezone)->setTimezone(config('app.timezone')));
        }

        return [
            $this->minorUnits($payments->sum('invoices.amount')),
            $this->minorUnits($expenses->sum('amount')),
            $this->minorUnits($salary->sum('salary_payments.amount')),
            $this->minorUnits($refunds->sum('refunds.amount')),
        ];
    }

    private function minorUnits(string|int|float $amount): int
    {
        return (int) round((float) $amount * 100);
    }

    private function money(int $amount): string
    {
        $digits = str_pad((string) abs($amount), 3, '0', STR_PAD_LEFT);

        return ($amount < 0 ? '-' : '').substr($digits, 0, -2).'.'.substr($digits, -2);
    }

    // Finance dates, branch scope, and response helpers.
    private function dateRules(User $user): array
    {
        return ['required', 'date_format:Y-m-d', 'before_or_equal:'.today($this->timezone($user))->toDateString()];
    }

    private function timezone(User $user): string
    {
        return Salon::findOrFail($user->salon_id)->timezone ?? config('app.timezone');
    }

    private function expenses(User $user): Builder
    {
        return Expense::where('branch_id', $user->branch_id);
    }

    private function closings(User $user): Builder
    {
        return DailyClosing::where('daily_closings.branch_id', $user->branch_id);
    }

    private function lockSalon(User $user): void
    {
        Salon::query()->lockForUpdate()->findOrFail($user->salon_id);
    }

    private function admin(Request $request): User
    {
        $user = $request->user();
        abort_unless($user->role === 'salon_admin' && Branch::where('salon_id', $user->salon_id)
            ->whereKey($user->branch_id)
            ->exists(), 403);

        return $user;
    }

    private function invalid(string $field, string $message): never
    {
        throw ValidationException::withMessages([$field => $message]);
    }
}
