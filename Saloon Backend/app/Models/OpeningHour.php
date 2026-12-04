<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Weekly salon opening times. */
class OpeningHour extends Model
{
    protected $fillable = ['salon_id', 'weekday', 'is_closed', 'opens_at', 'closes_at'];

    protected $casts = ['is_closed' => 'boolean'];
}
