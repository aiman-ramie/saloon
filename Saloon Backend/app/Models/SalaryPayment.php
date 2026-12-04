<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Recorded employee payout and the salary amount used. */
class SalaryPayment extends Model
{
    protected $fillable = ['employee_id', 'salary_rate_id', 'salary_month', 'amount', 'payment_method', 'drawer_cash', 'reference', 'actor_id', 'paid_at'];

    protected $casts = ['amount' => 'decimal:2'];
}
