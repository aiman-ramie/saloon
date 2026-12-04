<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** An audited repayment against a paid invoice. */
class Refund extends Model
{
    protected $fillable = ['invoice_id', 'actor_id', 'business_date', 'amount', 'reason', 'idempotency_key'];

    protected $casts = ['amount' => 'decimal:2'];

    protected $hidden = ['idempotency_key'];
}
