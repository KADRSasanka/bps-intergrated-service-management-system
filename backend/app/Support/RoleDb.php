<?php

namespace App\Support;

use App\Models\UserAccount;
use Illuminate\Database\Connection;
use Illuminate\Support\Facades\DB;

/**
 * Picks the SQL Server connection for the signed-in user's role and tells the
 * database who is acting (used by the audit triggers and vw_my_requests).
 *
 * Usage in a controller:  $db = RoleDb::for($request->user());
 *                         $db->select('EXEC dbo.sp_cancel_reservation ?, ?', [...]);
 */
class RoleDb
{
    private const CONNECTIONS = [
        'Admin'         => 'sqlsrv_admin',
        'Subject Clerk' => 'sqlsrv_clerk',
        'Officer'       => 'sqlsrv_officer',
        'Customer'      => 'sqlsrv_customer',
    ];

    public static function for(UserAccount $user): Connection
    {
        $name = self::CONNECTIONS[$user->role] ?? abort(403, 'Unknown role.');
        $db = DB::connection($name);

        // Set on every request: the connection (and its session) may be reused.
        // Values are cast to int, so nothing user-supplied reaches the SQL text.
        $db->unprepared("EXEC sys.sp_set_session_context @key = N'user_id', @value = " . (int) $user->user_id);

        if ($user->role === 'Customer') {
            $db->unprepared("EXEC sys.sp_set_session_context @key = N'customer_id', @value = " . (int) $user->customerId());
        }

        return $db;
    }
}
