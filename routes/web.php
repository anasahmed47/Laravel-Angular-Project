<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return redirect('/daily-updates');
});

Route::get('/daily-updates{any?}', function () {
    return view('app');
})->where('any', '.*');
