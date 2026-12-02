<?php

use App\Http\Controllers\NotificationController;
use App\Http\Controllers\NotificationPreferenceController;
use App\Http\Controllers\PasswordController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\TaskController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

// Check email verification status
Route::get('/email/verification-status', function (Request $request) {
    return response()->json([
        'verified' => $request->user()->hasVerifiedEmail(),
    ]);
})->middleware('auth:sanctum');

// Task management and profile API routes
Route::middleware('auth:sanctum')->group(function () {
    Route::apiResource('tasks', TaskController::class);

    // Update authenticated user's profile
    Route::put('/profile', [ProfileController::class, 'update']);

    Route::put('/password', [PasswordController::class, 'update']);

    // Notification preferences
    Route::get('/notification-preferences', [NotificationPreferenceController::class, 'show']);

    Route::put('/notification-preferences', [NotificationPreferenceController::class, 'update']);

    // Notification routes
    Route::get('/notifications', [NotificationController::class, 'index']);

    Route::patch('/notifications/{id}/read', [NotificationController::class, 'markAsRead']);

    Route::patch('/notifications/read-all', [NotificationController::class, 'markAllAsRead']);

    Route::delete('/notifications/{id}', [NotificationController::class, 'destroy']);
});
