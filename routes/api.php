<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\DailyUpdateController;

Route::apiresource('daily-updates', DailyUpdateController::class);