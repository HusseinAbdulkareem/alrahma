<?php

use App\Http\Controllers\PayController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::prefix('pay/{token}')->middleware('throttle:30,1')->group(function () {
    Route::get('/', [PayController::class, 'show'])->name('pay.show');
    Route::post('/', [PayController::class, 'pay'])->name('pay.submit');
    Route::post('cancel', [PayController::class, 'cancel'])->name('pay.cancel');
});
