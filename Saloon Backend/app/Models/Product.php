<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Salon catalog product, with stock tracked by branch. */
class Product extends Model
{
    protected $fillable = ['salon_id', 'name', 'sku', 'unit', 'sale_price', 'minimum_stock_level'];

    protected $casts = ['sale_price' => 'decimal:2'];
}
