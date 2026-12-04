<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Platform subscription term and configured price. */
class Package extends Model
{
    protected $fillable = ['name', 'term_months'];

    public $timestamps = false;

    protected $casts = ['price_pkr' => 'decimal:2'];
}
