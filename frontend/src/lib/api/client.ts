// The ONLY place that calls fetch. Hand-written on purpose (supervisor requirement):
// base URL, bearer token, JSON, error envelope and 401 handling live here.

import { ApiError } from './errors';
import { snakeKeys } from './case';
import { clearToken, getToken } from './token';
import type { ApiErrorBody } from '@/types/api';

const BASE = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/api/v1').replace(/\/+$/, '');

export const AUTH_EXPIRED_EVENT = 'auth:expired';

type Query = Record<string, string | number | boolean | undefined | null>;

interface Options {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  query?: Query;
  /** camelCase object; sent as snake_case JSON */
  body?: unknown;
}

function buildUrl(path: string, query?: Query): string {
  const url = new URL(`${BASE}${path}`);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, String(value));
  }
  return url.toString();
}

export async function request<T>(path: string, options: Options = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(buildUrl(path, options.query), {
      method: options.method ?? 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(snakeKeys(options.body)) : undefined,
    });
  } catch {
    throw new ApiError(0, 'NETWORK_ERROR', 'Cannot reach the server. Check your connection and try again.');
  }

  if (res.status === 204) return undefined as T;

  let json: unknown = null;
  try {
    const text = await res.text();
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }

  if (!res.ok) {
    const body = (json ?? {}) as ApiErrorBody;
    if (res.status === 401 && token && path !== '/auth/login') {
      clearToken();
      if (typeof window !== 'undefined') window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
    }
    throw new ApiError(
      res.status,
      body.code ?? 'UNKNOWN',
      body.message ?? res.statusText ?? 'Request failed',
      body.errors,
    );
  }

  return json as T;
}
