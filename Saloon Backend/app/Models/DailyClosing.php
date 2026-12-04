<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Final reconciliation for a branch cash drawer. */
class DailyClosing extends Model
{
    protected $fillable = ['branch_id', 'actor_id', 'business_date', 'opening_cash', 'cash_payments', 'cash_refunds', 'cash_expenses', 'cash_salary_payments', 'expected_cash', 'counted_cash', 'variance', 'closing_notes'];

    protected $casts = ['opening_cash' => 'decimal:2', 'cash_payments' => 'decimal:2', 'cash_refunds' => 'decimal:2', 'cash_expenses' => 'decimal:2', 'cash_salary_payments' => 'decimal:2', 'expected_cash' => 'decimal:2', 'counted_cash' => 'decimal:2', 'variance' => 'decimal:2'];

    public static function ensureDayOpen(int $branchId, string $date): void
    {
        abort_if(static::where('branch_id', $branchId)->where('business_date', '>=', $date)->exists(),
            409, 'This business date is already closed.');
    }
}
