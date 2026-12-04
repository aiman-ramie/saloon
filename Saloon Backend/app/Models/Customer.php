<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Salon customer and the normalized duplicate key. */
class Customer extends Model
{
    protected $fillable = ['salon_id', 'full_name', 'mobile', 'gender', 'notes', 'identity_key'];
}
