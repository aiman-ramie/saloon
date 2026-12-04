<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Employee schedule for a business date. */
class Shift extends Model
{
    protected $fillable = ['employee_id', 'business_date', 'start_time', 'end_time', 'is_day_off'];
}
