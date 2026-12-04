<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Salon subscription term and change history. */
class Subscription extends Model
{
    protected $fillable = [
        'salon_id', 'package_id', 'created_by_user_id', 'starts_on', 'ends_before',
        'renewal_note', 'charged_amount',
    ];

    protected $casts = ['charged_amount' => 'decimal:2'];
}
