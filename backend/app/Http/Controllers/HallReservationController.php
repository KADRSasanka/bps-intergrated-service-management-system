<?php

namespace App\Http\Controllers;

use App\Support\RoleDb;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Hall reservations. Business rules live in the stored procedures; this class
 * validates the input shape and calls them on the signed-in role's SQL login.
 */
class HallReservationController extends Controller
{
    // POST /api/v1/reservations   (Customer, Subject Clerk)
    // Creates a PENDING request. It holds nothing: overlap is checked when the clerk approves.
    public function store(Request $request): JsonResponse
    {
        $user = $request->user();
        $isClerk = $user->role === 'Subject Clerk';

        $rules = [
            'hall_id'              => ['required', 'integer', 'min:1'],
            'purpose'              => ['required', 'string', 'max:200'],
            'expected_crowd'       => ['required', 'integer', 'min:1'],
            'start_datetime'       => ['required', 'date_format:Y-m-d\TH:i:s'],
            'end_datetime'         => ['required', 'date_format:Y-m-d\TH:i:s', 'after:start_datetime'],
            'special_requirements' => ['nullable', 'string', 'max:500'],
        ];
        if ($isClerk) {
            $rules['customer_id'] = ['required', 'integer', 'min:1'];
        }
        $data = $request->validate($rules);

        // Customers always act as themselves. customer_id in the body is ignored for them.
        $customerId = $isClerk ? (int) $data['customer_id'] : $user->customerId();
        if (! $customerId) {
            abort(403);
        }

        $db = RoleDb::for($user);

        $row = $db->selectOne(
            'SET NOCOUNT ON;
             DECLARE @id INT;
             EXEC dbo.sp_create_reservation
                  @customer_id = ?, @hall_id = ?, @purpose = ?, @expected_crowd = ?,
                  @start_datetime = ?, @end_datetime = ?, @special_requirements = ?,
                  @user_id = ?, @request_id = @id OUTPUT;
             SELECT @id AS request_id;',
            [
                $customerId,
                (int) $data['hall_id'],
                $data['purpose'],
                (int) $data['expected_crowd'],
                $data['start_datetime'],
                $data['end_datetime'],
                $data['special_requirements'] ?? null,
                $user->user_id,
            ]
        );

        return response()->json(['data' => [
            'request_id'         => (int) $row->request_id,
            'status'             => 'Pending',
            'reservation_status' => 'Pending',
        ]], 201);
    }
}
