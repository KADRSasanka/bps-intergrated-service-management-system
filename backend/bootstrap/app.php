<?php

use App\Support\DbErrors;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // usage in routes: ->middleware('role:Admin,Subject Clerk')   (no space after the comma)
        $middleware->alias([
            'role' => \App\Http\Middleware\EnsureRole::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );

        // Every API error uses { message, code, errors? } (docs/api-contract.md, section 2).

        // SQL Server errors: business-rule THROWs from procedures and triggers
        $exceptions->render(function (QueryException $e, Request $request) {
            if ($request->is('api/*')) {
                return DbErrors::response($e);
            }
        });

        $exceptions->render(function (ValidationException $e, Request $request) {
            if ($request->is('api/*')) {
                return response()->json([
                    'message' => $e->getMessage(),
                    'code' => 'INVALID_INPUT',
                    'errors' => $e->errors(),
                ], 422);
            }
        });

        $exceptions->render(function (AuthenticationException $e, Request $request) {
            if ($request->is('api/*')) {
                return response()->json(['message' => 'Please sign in.', 'code' => 'UNAUTHENTICATED'], 401);
            }
        });

        // 403 / 404 / 429 and other HTTP errors (abort(), unknown routes, throttling)
        $exceptions->render(function (HttpExceptionInterface $e, Request $request) {
            if ($request->is('api/*')) {
                $status = $e->getStatusCode();
                [$code, $message] = match ($status) {
                    403 => ['FORBIDDEN', 'You are not allowed to do that.'],
                    404 => ['NOT_FOUND', 'Not found.'],
                    429 => ['TOO_MANY_REQUESTS', 'Too many attempts. Please wait a moment and try again.'],
                    default => ['ERROR', $e->getMessage() ?: 'The request could not be completed.'],
                };

                return response()->json(['message' => $message, 'code' => $code], $status);
            }
        });
    })->create();
