<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Tenant record and shared salon settings. */
class Salon extends Model
{
    public const CURRENCIES = ['PKR', 'USD', 'AED'];
    public const DEFAULT_BRAND_COLOR = '#A78163';
    public const DEFAULT_BRAND_THEME = 'warm-neutral';
    public const BRAND_THEMES = [
        'warm-neutral', 'rose-blush', 'ocean-blue', 'sage-green', 'royal-plum', 'charcoal-gold',
    ];
    public const BRAND_PALETTE_FIELDS = [
        'primary', 'sidebar', 'background', 'surface', 'surfaceAlt', 'text', 'muted', 'border',
    ];

    protected $fillable = ['name', 'currency', 'brand_color', 'brand_theme', 'brand_palette'];

    protected function casts(): array
    {
        return ['brand_palette' => 'array'];
    }
}
