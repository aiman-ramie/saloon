<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Effective-dated employee salary. */
class SalaryRate extends Model
{
    protected $fillable = ['employee_id', 'amount', 'effective_date', 'actor_id'];

    protected $casts = ['amount' => 'decimal:2'];
}
