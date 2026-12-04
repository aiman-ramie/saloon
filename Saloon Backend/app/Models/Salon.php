<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Tenant record and shared salon settings. */
class Salon extends Model
{
    public const CURRENCIES = ['PKR', 'USD', 'AED'];

    protected $fillable = ['name', 'currency'];
}
