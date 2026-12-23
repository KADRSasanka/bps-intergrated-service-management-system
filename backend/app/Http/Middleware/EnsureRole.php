<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Usage in routes:  ->middleware(['auth:sanctum', 'role:Admin,Subject Clerk'])
 * Rejects inactive users and users whose role is not in the list.
 */
class EnsureRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if (! $user || ! $user->is_active) {
            return response()->json(['message' => 'Please sign in.', 'code' => 'UNAUTHENTICATED'], 401);
        }

        if ($roles !== [] && ! in_array($user->role, $roles, true)) {
            return response()->json(['message' => 'You are not allowed to do that.', 'code' => 'FORBIDDEN'], 403);
        }

        return $next($request);
    }
}
