<?php

namespace App\Http\Controllers;

use App\Http\ReadCache;
use App\Models\DailyClosing;
use App\Models\Expense;
use App\Models\Invoice;
use App\Models\Product;
use App\Models\Refund;
use App\Models\StockMovement;
use App\Models\TicketItem;
use App\Models\User;
use Illuminate\Database\Query\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Validation\ValidationException;

/**
 * Builds report totals, tables, and charts from filtered branch data.
 * Aggregate queries use model tables without hydrating rows as individual records.
 */
class ReportDataController extends SalonReadController
{
    // Expense register and closing history.
    public function expenses(Request $request): JsonResponse
    {
        $user = $this->staff($request);

        return ReadCache::remember($request, function () use ($request, $user): JsonResponse {
            $input = $this->filters($request, [
                'category' => ['nullable', 'string', 'max:60'],
                'payment_method' => ['nullable', 'in:cash,bank_transfer'],
                'status' => ['nullable', 'in:draft,finalized'],
                'month' => ['nullable', 'date_format:Y-m'],
            ]);
            if (isset($input['month'])) {
                $month = Carbon::parse($input['month'].'-01');
                $input['from'] ??= $month->toDateString();
                $input['to'] ??= $month->endOfMonth()->toDateString();
            }
            $rows = $this->expenseRows($user, $input);
            $this->equalFilters($rows, ['status' => 'e.status'], $input);
            $posted = (clone $rows)->where('e.status', 'finalized');
            $chart = $this->expenseChart(clone $posted);

            return response()->json([
                'data' => [
                    'metrics' => ['finalized_amount' => $this->money($posted->sum('e.amount')),
                        'total_amount' => $this->money((clone $rows)->sum('e.amount')),
                        'draft_amount' => $this->money((clone $rows)->where('e.status', 'draft')->sum('e.amount'))],
                    'category_bars' => $chart,
                    'expenses' => $this->page($rows->select('e.*', 'u.name as actor')->leftJoin('users as u', 'u.id', '=', 'e.actor_id')
                        ->orderByDesc('e.expense_date')->orderByDesc('e.id'), $input),
                ],
            ]);
        });
    }

    public function dailyClosings(Request $request): JsonResponse
    {
        $user = $this->staff($request);

        return ReadCache::remember($request, function () use ($request, $user): JsonResponse {
            $input = $this->filters($request, ['variance' => ['nullable', 'in:balanced,short,over']]);
            $query = $this->dates(DailyClosing::query()->toBase()->from('daily_closings', 'd')->join('users as u', 'u.id', '=', 'd.actor_id')
                ->where('d.branch_id', $user->branch_id)->select('d.*', 'u.name as actor', 'd.created_at as closed_at'), 'd.business_date', $input);
            match ($input['variance'] ?? null) {
                'balanced' => $query->where('d.variance', '=', 0),
                'short' => $query->where('d.variance', '<', 0),
                'over' => $query->where('d.variance', '>', 0),
                default => null,
            };
            $this->search($query, ['u.name', 'd.closing_notes', 'd.business_date'], $input['search'] ?? null);

            return response()->json([
                'data' => $this->page($query->orderByDesc('d.business_date')->orderByDesc('d.id'), $input),
            ]);
        });
    }

    // Financial overview and sales comparisons.
    public function finance(Request $request): JsonResponse
    {
        $user = $this->staff($request);

        return ReadCache::remember($request, function () use ($request, $user): JsonResponse {
            $input = $this->period($user, $request, [
                'payment_method' => ['nullable', 'in:cash,bank_transfer'],
                'compare' => ['nullable', 'boolean'],
                'daily_search' => ['nullable', 'string', 'max:120'],
            ]);
            $daily = $this->daily($user, $input);
            $table = $this->search(clone $daily, ['business_date', 'invoiced_total', 'net_collected', 'finalized_expenses', 'net_inflow'],
                $input['daily_search'] ?? null);
            $report = [
                'period' => $this->periodDates($input), 'metrics' => $this->totals($daily),
                'comparison' => $this->comparePeriod($user, $input),
                'finance_daily' => $this->page($table->orderByDesc('business_date'), $input),
            ];

            return response()->json(['data' => $report]);
        });
    }

    public function sales(Request $request): JsonResponse
    {
        $user = $this->staff($request);

        return ReadCache::remember($request, function () use ($request, $user): JsonResponse {
            $input = $this->period($user, $request, [
                'payment_method' => ['nullable', 'in:cash,bank_transfer'], 'compare' => ['nullable', 'boolean'],
                'invoice_page' => ['sometimes', 'integer', 'min:1'],
            ]);
            $daily = $this->daily($user, $input);
            $invoices = $this->invoiceRows($user, $input);
            $refundAmount = Refund::query()->toBase()->selectRaw('COALESCE(SUM(amount), 0)')->whereColumn('invoice_id', 'i.id');

            return response()->json([
                'data' => [
                    'period' => $this->periodDates($input), 'metrics' => $this->totals($daily), 'comparison' => $this->comparePeriod($user, $input),
                    'invoices' => $this->page($invoices->select('i.id', 'i.ticket_id', 'i.business_date', 'i.amount', 'i.payment_method', 'i.reference',
                        'c.id as customer_id', 'c.full_name as customer_name')->selectSub($refundAmount, 'refunded')
                        ->orderByDesc('i.business_date')
                        ->orderByDesc('i.id'), $input, 'invoice_page'),
                ],
            ]);
        });
    }

    // Current and historical stock valuation.
    public function financialInventory(Request $request): JsonResponse
    {
        $user = $this->staff($request);

        return ReadCache::remember($request, function () use ($request, $user): JsonResponse {
            $input = $this->period($user, $request, [
                'as_of' => ['nullable', 'date_format:Y-m-d', 'before_or_equal:'.today($this->timezone($user))->toDateString()],
            ]);
            $stock = Product::query()->toBase()->from('products', 'p')->where('p.salon_id', $user->salon_id);
            $cost = 's.weighted_avg_unit_cost';
            $asOf = $input['as_of'] ?? $input['to'];
            $historical = isset($input['as_of']) || $asOf < today($this->timezone($user))->toDateString();
            if ($historical) {
                $cutoff = Carbon::parse($asOf, $this->timezone($user))->addDay()->setTimezone(config('app.timezone'));
                $lastMovement = StockMovement::query()->toBase()->where('branch_id', $user->branch_id)
                    ->where('created_at', '<', $cutoff)
                    ->groupBy('product_id')
                    ->selectRaw('MAX(id) AS id, product_id');
                $stock->leftJoinSub($lastMovement, 'last_movement', 'last_movement.product_id', '=', 'p.id')
                    ->leftJoin('stock_movements as s', 'last_movement.id', '=', 's.id')->where('p.created_at', '<', $cutoff);
                $cost = 's.balance_unit_cost';
            } else {
                $stock->leftJoin('stock_balances as s',
                    fn ($join) => $join->on('s.product_id', '=', 'p.id')->where('s.branch_id', $user->branch_id));
            }
            $this->search($stock, ['p.name', 'p.sku'], $input['search'] ?? null);
            $value = "COALESCE(s.on_hand_quantity, 0) * COALESCE($cost, 0)";
            $metrics = $this->totals($this->daily($user, array_diff_key($input, ['search' => true])));
            $metrics['inventory_value'] = $this->money((clone $stock)
                ->selectRaw("COALESCE(SUM($value), 0) AS value")
                ->first()
                ->value);
            $rows = $stock->select('p.id as product_id', 'p.sku', 'p.name', "$cost as weighted_avg_unit_cost")
                ->selectRaw("COALESCE(s.on_hand_quantity, 0) AS as_of_qty, $value AS stock_value");

            return response()->json([
                'data' => [
                    'period' => $this->periodDates($input), 'metrics' => $metrics,
                    'valuation_basis' => $historical ? 'historical' : 'current', 'valuation_date' => $historical ? $asOf : null,
                    'valuation' => $this->page((clone $rows)->orderBy('p.name')->orderBy('p.id'), $input),
                ],
            ]);
        });
    }

    // Service and employee performance.
    public function serviceEmployee(Request $request): JsonResponse
    {
        $user = $this->staff($request);

        return ReadCache::remember($request, function () use ($request, $user): JsonResponse {
            $input = $this->period($user, $request, [
                'employee_id' => ['nullable', 'integer', 'min:1'], 'service_id' => ['nullable', 'integer', 'min:1'],
                'group_by' => ['nullable', 'in:employee,service'],
            ]);
            $from = Carbon::parse($input['from'], $this->timezone($user))->setTimezone(config('app.timezone'));
            $until = Carbon::parse($input['to'], $this->timezone($user))
                ->addDay()
                ->setTimezone(config('app.timezone'));
            $lines = TicketItem::query()->toBase()->from('ticket_items', 'item')->join('tickets as t', 't.id', '=', 'item.ticket_id')
                ->join('visits as v', 'v.id', '=', 't.visit_id')->join('employees as e', 'e.id', '=', 't.employee_id')
                ->join('services as s', 's.id', '=', 'item.service_id')->where('v.branch_id', $user->branch_id)
                ->where('item.completed_at', '>=', $from)->where('item.completed_at', '<', $until);
            $this->equalFilters($lines, ['employee_id' => 'e.id', 'service_id' => 's.id'], $input);
            $this->search($lines, ['e.name', 's.name'], $input['search'] ?? null);
            $sum = 'SUM(item.quantity) AS completed_service_units, SUM(item.quantity * item.unit_price) AS service_value';
            $totals = (clone $lines)->selectRaw($sum)->first();
            $groupByService = ($input['group_by'] ?? 'employee') === 'service';
            $dimension = $groupByService ? 's' : 'e';
            $label = $groupByService ? 'service' : 'employee';
            $grouped = (clone $lines)->select("$dimension.id as ${label}_id", "$dimension.name as ${label}_name")
                ->selectRaw($sum)
                ->groupBy("$dimension.id", "$dimension.name")
                ->orderByDesc('completed_service_units')
                ->orderBy("$dimension.id");

            return response()->json([
                'data' => [
                    'period' => $this->periodDates($input), 'group_by' => $label,
                    'metrics' => ['completed_service_units' => (int) $totals->completed_service_units, 'service_value' => $this->money($totals->service_value ?? 0)],
                    'performance' => $this->page($grouped, $input),
                ],
            ]);
        });
    }

    private function comparePeriod(User $user, array $input): ?array
    {
        if (empty($input['compare'])) {
            return null;
        }
        $start = Carbon::parse($input['from']);
        $length = (int) $start->diffInDays(Carbon::parse($input['to'])) + 1;
        $previous = array_replace($input, [
            'from' => $start->copy()->subDays($length)->toDateString(),
            'to' => $start->copy()->subDay()->toDateString(),
        ]);

        return ['period' => $this->periodDates($previous), 'metrics' => $this->totals($this->daily($user, $previous))];
    }

    // Report dates, source queries, and aggregates.
    private function period(User $user, Request $request, array $rules = []): array
    {
        $input = $this->filters($request, $rules);
        $end = $input['to'] ?? today($this->timezone($user))->toDateString();
        $start = $input['from'] ?? Carbon::parse($end)->startOfMonth()->toDateString();
        if ($start > $end || Carbon::parse($start)->diffInDays(Carbon::parse($end)) > 365) {
            throw ValidationException::withMessages(['to' => 'Select a valid reporting period of at most 366 days.']);
        }

        return array_replace($input, ['from' => $start, 'to' => $end]);
    }

    private function periodDates(array $input): array
    {
        return ['from' => $input['from'], 'to' => $input['to']];
    }

    private function invoiceRows(User $user, array $input): Builder
    {
        $query = Invoice::query()->toBase()->from('invoices', 'i')->join('tickets as t', 't.id', '=', 'i.ticket_id')
            ->join('visits as v', 'v.id', '=', 't.visit_id')->join('customers as c', 'c.id', '=', 'v.customer_id')
            ->where('v.branch_id', $user->branch_id);
        $this->dates($query, 'i.business_date', $input);
        $this->equalFilters($query, ['payment_method' => 'i.payment_method'], $input);

        return $this->search($query, ['c.full_name', 'c.mobile', 'i.reference', 'i.id', 'i.amount', 'i.business_date'], $input['search'] ?? null);
    }

    private function expenseRows(User $user, array $input): Builder
    {
        $query = $this->dates(Expense::query()->toBase()->from('expenses', 'e')->where('e.branch_id', $user->branch_id), 'e.expense_date', $input);
        $this->equalFilters($query, ['category' => 'e.category', 'payment_method' => 'e.payment_method'], $input);

        return $this->search($query, ['e.title', 'e.category'], $input['search'] ?? null);
    }

    private function expenseChart(Builder $query): Collection
    {
        return $query->select('e.category')->selectRaw('SUM(e.amount) AS finalized_amount')
            ->groupBy('e.category')->orderByDesc('finalized_amount')->orderBy('e.category')->get();
    }

    private function daily(User $user, array $input): Builder
    {
        // A refund affects collections on the date it is recorded, even for an older invoice.
        $invoices = $this->invoiceRows($user, $input)
            ->selectRaw('i.business_date AS business_date, SUM(i.amount) AS sales, 0 AS expenses, 0 AS refunds')->groupBy('i.business_date');
        $expenses = $this->expenseRows($user, $input)->where('e.status', 'finalized')
            ->selectRaw('e.expense_date AS business_date, 0 AS sales, SUM(e.amount) AS expenses, 0 AS refunds')->groupBy('e.expense_date');
        $refunds = $this->invoiceRows($user, array_diff_key($input, ['from' => true, 'to' => true]))
            ->join('refunds as r', 'r.invoice_id', '=', 'i.id')
            ->selectRaw('r.business_date AS business_date, 0 AS sales, 0 AS expenses, SUM(r.amount) AS refunds')->groupBy('r.business_date');
        $this->dates($refunds, 'r.business_date', $input);
        $grouped = Invoice::query()->toBase()
            ->fromSub($invoices->unionAll($expenses)
                ->unionAll($refunds), 'activity')
            ->select('business_date')
            ->selectRaw('SUM(sales) AS invoiced_total, SUM(refunds) AS refunded, SUM(sales) - SUM(refunds) AS net_collected,
                SUM(expenses) AS finalized_expenses, SUM(sales) - SUM(refunds) - SUM(expenses) AS net_inflow')
            ->groupBy('business_date');

        return Invoice::query()->toBase()->fromSub($grouped, 'daily');
    }

    private function totals(Builder $daily): array
    {
        $row = (clone $daily)->selectRaw('SUM(invoiced_total) AS invoiced_total, SUM(refunded) AS refunded, SUM(net_collected) AS net_collected,
            SUM(finalized_expenses) AS finalized_expenses, SUM(net_inflow) AS net_inflow')->first();

        return array_map(fn ($amount) => $this->money($amount ?? 0), (array) $row);
    }
}
