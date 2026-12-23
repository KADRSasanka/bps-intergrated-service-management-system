import type { Role } from '@/types/domain';

/**
 * Where each role lands after signing in.
 * Every role goes to /dashboard for now. When the role screens exist, change it here only
 * (for example Customer -> '/halls', Subject Clerk -> '/clerk/bookings').
 */
export function homePathFor(role: Role): string {
  switch (role) {
    case 'Admin':
    case 'Subject Clerk':
    case 'Officer':
    case 'Customer':
      return '/dashboard';
  }
}

/**
 * Accepts the ?next= value only if it is a path on this site.
 * Blocks "https://evil.com", "//evil.com" and "/\evil.com" (open-redirect attempts).
 */
export function safeNext(raw: string | null): string | null {
  if (!raw) return null;
  if (!raw.startsWith('/') || raw.startsWith('//') || raw.startsWith('/\\')) return null;
  if (raw.startsWith('/login')) return null;
  return raw;
}
