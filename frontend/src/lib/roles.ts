import type { Role } from '@/types/domain';

/**
 * Where each role lands after signing in. Change it here only.
 * Customers go to the halls and the Subject Clerk to the reservation queue; the other roles use /dashboard until their screens exist.
 */
export function homePathFor(role: Role): string {
  switch (role) {
    case 'Customer':
      return '/halls';
    case 'Subject Clerk':
      return '/clerk/reservations';
    case 'Admin':
    case 'Officer':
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
