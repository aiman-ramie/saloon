<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Salon location used to scope operational records. */
class Branch extends Model
{
    protected $fillable = ['salon_id', 'name'];
}
