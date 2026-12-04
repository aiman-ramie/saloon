<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Queue entry, chair assignment, and customer outcome. */
class Visit extends Model
{
    protected $fillable = ['branch_id', 'customer_id', 'appointment_id', 'chair_id', 'business_date', 'started_at', 'queue_number', 'status', 'created_by_user_id'];
}
