<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Audited change in branch stock and the resulting balance. */
class StockMovement extends Model
{
    protected $fillable = ['product_id', 'branch_id', 'actor_id', 'kind', 'quantity', 'on_hand_quantity', 'unit_cost', 'balance_unit_cost', 'receipt_date', 'reason', 'idempotency_key', 'payload_hash'];

    protected $casts = ['quantity' => 'decimal:3', 'on_hand_quantity' => 'decimal:3', 'unit_cost' => 'decimal:4', 'balance_unit_cost' => 'decimal:4'];
}
