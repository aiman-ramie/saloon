<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Dated or recurring salon closure. */
class Closure extends Model
{
    protected $fillable = ['salon_id', 'name', 'closure_date', 'is_all_day', 'starts_at', 'ends_at', 'repeats_yearly'];

    protected $casts = ['is_all_day' => 'boolean', 'repeats_yearly' => 'boolean'];
}
