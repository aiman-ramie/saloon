<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Initial cash drawer balance. */
class OpeningFloat extends Model
{
    protected $fillable = ['branch_id', 'actor_id', 'business_date', 'opening_cash'];

    protected $casts = ['opening_cash' => 'decimal:2'];
}
