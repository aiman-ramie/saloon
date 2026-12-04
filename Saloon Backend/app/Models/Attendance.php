<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** One staff attendance record per business day. */
class Attendance extends Model
{
    protected $fillable = ['employee_id', 'business_date', 'status', 'notes'];

    protected $table = 'attendance';
}
