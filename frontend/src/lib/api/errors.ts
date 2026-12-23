// One error type for every failed call. Codes come from docs/api-contract.md
// (HALL_ALREADY_BOOKED, INSUFFICIENT_STOCK, UNAUTHENTICATED, NETWORK_ERROR ...).

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly errors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = 'ApiError';
  }

  /** First validation message for a field, e.g. fieldError('nic'). Field names are snake_case as sent by the API. */
  fieldError(field: string): string | undefined {
    return this.errors?.[field]?.[0];
  }
}

export function isApiError(e: unknown): e is ApiError {
  return e instanceof ApiError;
}

/** Text safe to show to the user. */
export function errorMessage(e: unknown): string {
  if (isApiError(e)) return e.message;
  return 'Something went wrong. Please try again.';
}
