<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Staff absence period and approval state. */
class EmployeeLeave extends Model
{
    protected $fillable = ['employee_id', 'starts_at', 'ends_at', 'reason'];
}
