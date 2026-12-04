<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Support\Collection;

/** Catalog service and its optional inventory requirements. */
class Service extends Model
{
    protected $fillable = ['salon_id', 'name', 'category', 'base_price', 'duration_minutes'];

    protected $casts = ['base_price' => 'decimal:2', 'active' => 'boolean'];

    /** @return Collection<int, string> */
    public static function categoryNames(int $salonId): Collection
    {
        return ServiceCategory::where('salon_id', $salonId)->orderBy('name')->pluck('name');
    }

    public function inventory(): BelongsToMany
    {
        return $this->belongsToMany(Product::class, 'service_inventory')->withPivot('quantity');
    }
}
