<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\HallController;
use App\Http\Controllers\HallReservationController;
use App\Support\RoleDb;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::get('/health', fn () => response()->json(['status' => 'ok']));

    // Public
    Route::post('/auth/register', [AuthController::class, 'register'])->middleware('throttle:10,1');
    Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:10,1');

    // Any signed-in, active user
    Route::middleware(['auth:sanctum', 'role'])->group(function () {
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::post('/auth/logout', [AuthController::class, 'logout']);

        // TEMPORARY: proves each role uses its own SQL login and the session context is set.
        // Delete this route before the final submission.
        Route::get('/debug/connection', function (Request $request) {
            $db = RoleDb::for($request->user());

            return response()->json([
                'role'                => $request->user()->role,
                'sql_user'            => $db->selectOne('SELECT USER_NAME() AS v')->v,
                'session_user_id'     => $db->selectOne("SELECT CAST(SESSION_CONTEXT(N'user_id') AS INT) AS v")->v,
                'session_customer_id' => $db->selectOne("SELECT CAST(SESSION_CONTEXT(N'customer_id') AS INT) AS v")->v,
            ]);
        });
    });

    // Halls and reservations (docs/api-contract.md sections 6 and 7)
    Route::middleware(['auth:sanctum', 'role:Customer,Subject Clerk,Admin'])->group(function () {
        Route::get('/halls', [HallController::class, 'index']);
        Route::get('/halls/{hallId}/availability', [HallController::class, 'availability'])->whereNumber('hallId');
    });
    Route::middleware(['auth:sanctum', 'role:Customer,Subject Clerk'])->group(function () {
        Route::post('/reservations', [HallReservationController::class, 'store']);
    });
    Route::middleware(['auth:sanctum', 'role:Subject Clerk,Admin'])->group(function () {
        Route::get('/reservations', [HallReservationController::class, 'index']);
    });
    Route::middleware(['auth:sanctum', 'role:Subject Clerk'])->group(function () {
        Route::post('/reservations/{id}/approve', [HallReservationController::class, 'approve'])->whereNumber('id');
        Route::post('/reservations/{id}/cancel', [HallReservationController::class, 'cancel'])->whereNumber('id');
    });

    // Role-specific routes are added here as endpoints are built, for example:
    // Route::middleware(['auth:sanctum', 'role:Subject Clerk'])->group(function () { ... });
});
