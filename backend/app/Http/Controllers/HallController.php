<?php

namespace App\Http\Controllers;

use App\Support\RoleDb;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Halls for the portal. Runs on the SQL login of the signed-in role (RoleDb).
 * Shapes follow docs/api-contract.md section 6.
 */
class HallController extends Controller
{
    // GET /api/v1/halls
    public function index(Request $request): JsonResponse
    {
        $db = RoleDb::for($request->user());

        $halls = $db->select(
            'SELECT hall_id, name, capacity, rental_charge, charge_basis, description
             FROM dbo.Hall
             WHERE is_active = 1
             ORDER BY name'
        );

        $photos = collect($db->select('SELECT hall_id, file_path FROM dbo.Hall_Photo ORDER BY photo_id'))
            ->groupBy('hall_id');

        $data = array_map(fn ($h) => [
            'hall_id'       => (int) $h->hall_id,
            'name'          => $h->name,
            'capacity'      => (int) $h->capacity,
            'rental_charge' => (float) $h->rental_charge,
            'charge_basis'  => $h->charge_basis,
            'description'   => $h->description,
            'photos'        => $photos->get($h->hall_id, collect())->pluck('file_path')->values()->all(),
        ], $halls);

        return response()->json(['data' => $data]);
    }

    // GET /api/v1/halls/{hallId}/availability?from=2026-12-01&to=2026-12-31
    // Returns the BOOKED slots (Approved/Confirmed). Free time is everything else.
    public function availability(Request $request, int $hallId): JsonResponse
    {
        $range = $request->validate([
            'from' => ['required', 'date_format:Y-m-d'],
            'to'   => ['required', 'date_format:Y-m-d', 'after_or_equal:from'],
        ]);

        $db = RoleDb::for($request->user());

        // vw_hall_availability: one row per upcoming booking, or one row with NULLs for a free hall
        $rows = $db->select(
            'SELECT booked_from, booked_to FROM dbo.vw_hall_availability WHERE hall_id = ? ORDER BY booked_from',
            [$hallId]
        );

        if ($rows === []) {
            abort(404); // unknown or inactive hall
        }

        $from = Carbon::createFromFormat('Y-m-d', $range['from'])->startOfDay();
        $toExclusive = Carbon::createFromFormat('Y-m-d', $range['to'])->startOfDay()->addDay();

        $booked = [];
        foreach ($rows as $row) {
            if ($row->booked_from === null) {
                continue;
            }

            $start = Carbon::parse($row->booked_from);
            $end = Carbon::parse($row->booked_to);

            if ($start < $toExclusive && $end > $from) {
                $booked[] = [
                    'start_datetime' => $start->format('Y-m-d\TH:i:s'),
                    'end_datetime'   => $end->format('Y-m-d\TH:i:s'),
                ];
            }
        }

        return response()->json(['data' => ['hall_id' => $hallId, 'booked' => $booked]]);
    }
}
