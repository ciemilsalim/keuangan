<?php

use App\Http\Controllers\Auth\GoogleAuthController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ExpenseController;
use App\Http\Controllers\ProgressLogController;
use App\Http\Controllers\ProjectStageController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\SettingController;
use Illuminate\Support\Facades\Route;

Route::get('/', fn () => auth()->check()
    ? redirect()->route('dashboard')
    : redirect()->route('login')
);

Route::middleware('guest')->group(function () {
    Route::get('/login', [GoogleAuthController::class, 'showLogin'])->name('login');
    Route::get('/auth/google', [GoogleAuthController::class, 'redirect'])->name('auth.google');
    Route::get('/auth/google/callback', [GoogleAuthController::class, 'callback'])->name('auth.google.callback');
    Route::post('/auth/demo', [GoogleAuthController::class, 'demoLogin'])->name('auth.demo');
});

Route::middleware('auth')->group(function () {
    Route::post('/logout', [GoogleAuthController::class, 'logout'])->name('logout');

    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    Route::get('/transaksi', [ExpenseController::class, 'index'])->name('expenses.index');
    Route::post('/transaksi', [ExpenseController::class, 'store'])->name('expenses.store');
    Route::post('/transaksi/{expense}', [ExpenseController::class, 'update'])->name('expenses.update');
    Route::delete('/transaksi/{expense}', [ExpenseController::class, 'destroy'])->name('expenses.destroy');

    Route::get('/progres', [ProgressLogController::class, 'index'])->name('progress.index');
    Route::post('/progres', [ProgressLogController::class, 'store'])->name('progress.store');
    Route::post('/progres/{progressLog}', [ProgressLogController::class, 'update'])->name('progress.update');
    Route::delete('/progres/{progressLog}', [ProgressLogController::class, 'destroy'])->name('progress.destroy');

    Route::get('/laporan', [ReportController::class, 'index'])->name('reports.index');
    Route::get('/laporan/export/pdf', [ReportController::class, 'exportPdf'])->name('reports.export.pdf');
    Route::get('/laporan/export/excel', [ReportController::class, 'exportExcel'])->name('reports.export.excel');

    Route::get('/pengaturan', [SettingController::class, 'index'])->name('settings.index');
    Route::put('/pengaturan', [SettingController::class, 'update'])->name('settings.update');

    Route::post('/tahapan', [ProjectStageController::class, 'store'])->name('stages.store');
    Route::put('/tahapan/{stage}', [ProjectStageController::class, 'update'])->name('stages.update');
    Route::post('/tahapan/reorder', [ProjectStageController::class, 'reorder'])->name('stages.reorder');
    Route::delete('/tahapan/{stage}', [ProjectStageController::class, 'destroy'])->name('stages.destroy');
});
