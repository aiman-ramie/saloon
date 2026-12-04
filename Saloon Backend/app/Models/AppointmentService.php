<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Price and duration agreed at booking time. */
class AppointmentService extends Model
{
    protected $fillable = ['appointment_id', 'service_id', 'name', 'price', 'duration_minutes'];

    protected $casts = ['price' => 'decimal:2'];
}
