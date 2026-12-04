<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Current branch quantity and weighted-average cost. */
class StockBalance extends Model
{
    protected $fillable = ['product_id', 'branch_id', 'on_hand_quantity', 'weighted_avg_unit_cost'];

    protected $casts = ['on_hand_quantity' => 'decimal:3', 'weighted_avg_unit_cost' => 'decimal:4'];
}
