<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Audit entry for a finalized expense amount change. */
class ExpenseCorrection extends Model
{
    protected $fillable = ['expense_id', 'actor_id', 'old_amount', 'new_amount', 'reason'];

    protected $casts = ['old_amount' => 'decimal:2', 'new_amount' => 'decimal:2'];
}
