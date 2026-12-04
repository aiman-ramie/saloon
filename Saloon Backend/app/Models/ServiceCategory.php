<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** A salon-owned category, including categories with no services yet. */
class ServiceCategory extends Model
{
    protected $fillable = ['salon_id', 'name', 'name_key'];
}
