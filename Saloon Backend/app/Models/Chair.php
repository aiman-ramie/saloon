<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Branch chair and its availability flag. */
class Chair extends Model
{
    protected $fillable = ['salon_id', 'branch_id', 'name'];

    protected $casts = ['active' => 'boolean'];
}
