<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Service or product line with the agreed price. */
class TicketItem extends Model
{
    protected $fillable = ['ticket_id', 'service_id', 'product_id', 'name', 'unit_price', 'duration_minutes', 'quantity', 'completed_at', 'inventory_snapshot'];

    protected $casts = ['unit_price' => 'decimal:2', 'inventory_snapshot' => 'array'];
}
