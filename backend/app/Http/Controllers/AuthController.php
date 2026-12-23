<?php

namespace App\Http\Controllers;

use App\Models\UserAccount;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/**
 * Runs on the default connection (sqlsrv_auth = login bps_auth).
 * Shapes follow docs/api-contract.md section 5.
 */
class AuthController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        $data = $request->validate([
            'username'   => ['required', 'string', 'max:50', Rule::unique('User_Account', 'username')],
            'password'   => ['required', 'string', 'min:8', 'max:72'],
            'full_name'  => ['required', 'string', 'max:120'],
            'nic'        => ['required', 'regex:/^(\d{9}[VvXx]|\d{12})$/'],
            'contact_no' => ['required', 'regex:/^\d{9,15}$/'],
            'address'    => ['nullable', 'string', 'max:250'],
        ]);

        try {
            $customerId = DB::transaction(function () use ($data) {
                // The role is fixed here. Never take it from the request.
                $userId = DB::table('User_Account')->insertGetId([
                    'username'      => $data['username'],
                    'password_hash' => Hash::make($data['password']),
                    'role'          => 'Customer',
                ]);

                return DB::table('Customer')->insertGetId([
                    'user_id'    => $userId,
                    'full_name'  => $data['full_name'],
                    'nic'        => strtoupper($data['nic']),
                    'contact_no' => $data['contact_no'],
                    'address'    => $data['address'] ?? null,
                ]);
            });
        } catch (QueryException $e) {
            if (in_array((int) ($e->errorInfo[1] ?? 0), [2601, 2627], true)) {
                $field = str_contains($e->getMessage(), 'Customer') ? 'nic' : 'username';
                $message = $field === 'nic'
                    ? 'This NIC is already registered. Please visit the Sabha office.'
                    : 'That username is already taken.';

                throw ValidationException::withMessages([$field => [$message]]);
            }
            throw $e;
        }

        return response()->json(
            ['data' => ['customer_id' => (int) $customerId, 'username' => $data['username']]],
            201
        );
    }

    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'username' => ['required', 'string'],
            'password' => ['required', 'string'],
        ]);

        $user = UserAccount::where('username', $data['username'])->first();

        if (! $user || ! $user->is_active || ! Hash::check($data['password'], $user->password_hash)) {
            return response()->json(
                ['message' => 'Invalid username or password.', 'code' => 'INVALID_CREDENTIALS'],
                401
            );
        }

        return response()->json(['data' => [
            'token' => $user->createToken('web')->plainTextToken,
            'user'  => $this->userPayload($user),
        ]]);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json(['data' => $this->userPayload($request->user())]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(null, 204);
    }

    private function userPayload(UserAccount $user): array
    {
        return [
            'user_id'     => (int) $user->user_id,
            'username'    => $user->username,
            'role'        => $user->role,
            'designation' => $user->designation,
            'customer_id' => $user->customerId(),
        ];
    }
}
