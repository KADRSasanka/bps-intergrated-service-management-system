'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import type { Role } from '@/types/domain';

/**
 * Wrap any signed-in page:
 *   <RequireAuth>...</RequireAuth>                      any signed-in user
 *   <RequireAuth roles={['Subject Clerk']}>...</RequireAuth>   only these roles
 * This hides screens in the UI. The Laravel API still checks the role on every call.
 */
export function RequireAuth({ roles, children }: { roles?: Role[]; children: React.ReactNode }) {
  const { user, ready } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (ready && !user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [ready, user, router, pathname]);

  if (!ready || !user) {
    return <p className="p-8 text-slate-600">Loading…</p>;
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <main className="mx-auto max-w-md p-8 text-slate-900">
        <h1 className="text-xl font-semibold">No access</h1>
        <p className="mt-2 text-slate-600">Your account ({user.role}) cannot open this page.</p>
      </main>
    );
  }

  return <>{children}</>;
}
