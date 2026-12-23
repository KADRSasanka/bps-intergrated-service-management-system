<?php

namespace App\Support;

use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;

/**
 * Turns SQL Server errors into the error envelope from docs/api-contract.md:
 * { "message": "...", "code": "...", "errors"?: {...} }
 */
class DbErrors
{
    /** THROW numbers from 04_procedures.sql and 05_triggers.sql, plus common engine errors. */
    private const MAP = [
        50001 => ['HALL_ALREADY_BOOKED', 409],
        50002 => ['CAPACITY_EXCEEDED', 422],
        50003 => ['INSUFFICIENT_STOCK', 409],
        50004 => ['ADVANCE_REQUIRED', 422],
        50005 => ['INVALID_STATUS', 409],
        50006 => ['RETURN_EXCEEDS_ISSUED', 422],
        50007 => ['NBRO_REPORT_REQUIRED', 422],
        50008 => ['NOT_FOUND', 404],
        50010 => ['INVALID_DATE_RANGE', 422],
        50011 => ['NOT_YOUR_STEP', 403],
        50012 => ['INVALID_INPUT', 422],
        1205  => ['TRY_AGAIN', 409],   // deadlock victim
    ];

    public static function response(QueryException $e): JsonResponse
    {
        $number = (int) ($e->errorInfo[1] ?? 0);

        // Business rule raised by a procedure or trigger: the message was written for users.
        if (isset(self::MAP[$number])) {
            [$code, $status] = self::MAP[$number];

            return response()->json(['message' => self::cleanMessage($e), 'code' => $code], $status);
        }

        return match (true) {
            in_array($number, [2601, 2627], true) => response()->json(
                ['message' => 'That value already exists.', 'code' => 'INVALID_INPUT'], 422),
            $number === 547 => response()->json(
                ['message' => 'The data breaks a database rule.', 'code' => 'INVALID_INPUT'], 422),
            in_array($number, [229, 230, 297, 300], true) => response()->json(
                ['message' => 'You are not allowed to do that.', 'code' => 'FORBIDDEN'], 403),
            // A trigger blocked the change and rolled the transaction back.
            $number === 3609 => response()->json(
                ['message' => 'The change was blocked by a database rule.', 'code' => 'INVALID_STATUS'], 409),
            // Anything else: never show SQL text to the client (it is still logged).
            default => response()->json(
                ['message' => 'Something went wrong. Please try again.', 'code' => 'SERVER_ERROR'], 500),
        };
    }

    /** "[Microsoft][ODBC Driver 18 for SQL Server][SQL Server]Text" -> "Text" */
    private static function cleanMessage(QueryException $e): string
    {
        $raw = (string) ($e->errorInfo[2] ?? '');
        $text = trim((string) preg_replace('/^(\[[^\]]*\])+\s*/', '', $raw));

        return $text !== '' ? $text : 'The request could not be completed.';
    }
}
