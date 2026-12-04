<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Branch expense with draft and finalized states. */
class Expense extends Model
{
    protected $fillable = ['branch_id', 'actor_id', 'expense_date', 'category', 'title', 'amount', 'payment_method', 'status'];

    protected $casts = ['amount' => 'decimal:2'];
}
