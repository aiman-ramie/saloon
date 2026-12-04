<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Staff appointment, scheduled window, and booking status. */
class Appointment extends Model
{
    protected $fillable = ['branch_id', 'customer_id', 'employee_id', 'chair_id', 'starts_at', 'ends_at', 'status', 'created_by_user_id'];
}
