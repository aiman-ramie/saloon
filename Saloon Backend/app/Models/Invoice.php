<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Settled ticket and payment snapshot. */
class Invoice extends Model
{
    protected $fillable = ['ticket_id', 'actor_id', 'amount', 'currency', 'payment_method', 'reference', 'idempotency_key', 'business_date'];

    protected $casts = ['amount' => 'decimal:2'];
}
