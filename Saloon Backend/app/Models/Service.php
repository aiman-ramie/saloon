<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

/** Catalog service and its optional inventory requirements. */
class Service extends Model
{
    protected $fillable = ['salon_id', 'name', 'category', 'base_price', 'duration_minutes'];

    protected $casts = ['base_price' => 'decimal:2', 'active' => 'boolean'];

    public function inventory(): BelongsToMany
    {
        return $this->belongsToMany(Product::class, 'service_inventory')->withPivot('quantity');
    }
}
