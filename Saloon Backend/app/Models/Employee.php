<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Branch staff and optional receptionist login. */
class Employee extends Model
{
    protected $fillable = ['salon_id', 'branch_id', 'user_id', 'name', 'phone', 'role'];

    protected $casts = ['active' => 'boolean'];
}
