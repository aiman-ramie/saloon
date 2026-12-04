<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Open or settled ticket for a visit. */
class Ticket extends Model
{
    protected $fillable = ['visit_id', 'employee_id', 'status'];
}
