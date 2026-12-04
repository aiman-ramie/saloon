<?php

use Illuminate\Support\Facades\Route;

// Browser landing page. The JSON endpoints are registered in routes/api.php.
Route::get('/', function () {
    return view('welcome');
});
