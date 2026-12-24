<?php

namespace App\Http\Controllers;

use App\Support\RoleDb;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Hall reservations. The business rules live in the stored procedures; this class
 * validates the input shape and calls them on the signed-in role's SQL login.
 * Shapes follow docs/api-contract.md section 7.
 */
class HallReservationController extends Controller
{
    // GET /api/v1/reservations?date=&hall_id=&status=&page=&per_page=   (Subject Clerk, Admin)
    // Source: vw_daily_bookings. Pending first, then Approved, Confirmed, Cancelled.
    public function index(Request $request): JsonResponse
    {
        $f = $request->validate([
            'date'     => ['nullable', 'date_format:Y-m-d'],
            'hall_id'  => ['nullable', 'integer', 'min:1'],
            'status'   => ['nullable', 'in:Pending,Approved,Confirmed,Cancelled'],
            'page'     => ['nullable', 'integer', 'min:1'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $page = (int) ($f['page'] ?? 1);
        $perPage = (int) ($f['per_page'] ?? 25);

        $where = [];
        $bind = [];
        if (! empty($f['date'])) {
            $where[] = 'booking_date = ?';
            $bind[] = $f['date'];
        }
        if (! empty($f['hall_id'])) {
            $where[] = 'hall_id = ?';
            $bind[] = (int) $f['hall_id'];
        }
        if (! empty($f['status'])) {
            $where[] = 'status = ?';
            $bind[] = $f['status'];
        }
        $clause = $where === [] ? '' : 'WHERE ' . implode(' AND ', $where);

        $db = RoleDb::for($request->user());

        $total = (int) $db->selectOne("SELECT COUNT(*) AS n FROM dbo.vw_daily_bookings $clause", $bind)->n;

        $rows = $db->select(
            "SELECT reservation_id, booking_date, hall_id, hall_name, customer_id, customer_name, contact_no,
                    purpose, expected_crowd, start_datetime, end_datetime, status
             FROM dbo.vw_daily_bookings
             $clause
             ORDER BY CASE status WHEN 'Pending' THEN 0 WHEN 'Approved' THEN 1 WHEN 'Confirmed' THEN 2 ELSE 3 END,
                      start_datetime, reservation_id
             OFFSET ? ROWS FETCH NEXT ? ROWS ONLY",
            [...$bind, ($page - 1) * $perPage, $perPage]
        );

        $data = array_map(fn ($r) => [
            'reservation_id'  => (int) $r->reservation_id,
            'booking_date'    => Carbon::parse($r->booking_date)->format('Y-m-d'),
            'hall_id'         => (int) $r->hall_id,
            'hall_name'       => $r->hall_name,
            'customer_id'     => (int) $r->customer_id,
            'customer_name'   => $r->customer_name,
            'contact_no'      => $r->contact_no,
            'purpose'         => $r->purpose,
            'expected_crowd'  => (int) $r->expected_crowd,
            'start_datetime'  => Carbon::parse($r->start_datetime)->format('Y-m-d\TH:i:s'),
            'end_datetime'    => Carbon::parse($r->end_datetime)->format('Y-m-d\TH:i:s'),
            'status'          => $r->status,
        ], $rows);

        return response()->json([
            'data' => $data,
            'meta' => ['page' => $page, 'per_page' => $perPage, 'total' => $total],
        ]);
    }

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

    // POST /api/v1/reservations/{id}/approve   (Subject Clerk)
    // Pending -> Approved (hall is locked, overlap checked: 409 HALL_ALREADY_BOOKED).
    // With advance_amount the advance payment is recorded and the reservation is Confirmed.
    // Approved + advance_amount -> Confirmed. Approved without it -> 422 ADVANCE_REQUIRED.
    public function approve(Request $request, int $id): JsonResponse
    {
        $data = $request->validate([
            'advance_amount' => ['nullable', 'numeric', 'decimal:0,2', 'gt:0', 'max:99999999.99'],
            'receipt_no'     => ['nullable', 'string', 'max:30'],
        ]);

        $user = $request->user();
        $db = RoleDb::for($user);

        $db->statement(
            'EXEC dbo.sp_approve_reservation @request_id = ?, @user_id = ?, @advance_amount = ?, @receipt_no = ?',
            [$id, $user->user_id, $data['advance_amount'] ?? null, $data['receipt_no'] ?? null]
        );

        return $this->statusResponse($db, $id);
    }

    // POST /api/v1/reservations/{id}/cancel   (Subject Clerk)
    public function cancel(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        $db = RoleDb::for($user);

        $db->statement('EXEC dbo.sp_cancel_reservation @request_id = ?, @user_id = ?', [$id, $user->user_id]);

        return $this->statusResponse($db, $id);
    }

    private function statusResponse($db, int $id): JsonResponse
    {
        $row = $db->selectOne('SELECT status FROM dbo.Hall_Reservation WHERE request_id = ?', [$id]);
        if (! $row) {
            abort(404);
        }

        return response()->json(['data' => ['request_id' => $id, 'reservation_status' => $row->status]]);
    }
}
