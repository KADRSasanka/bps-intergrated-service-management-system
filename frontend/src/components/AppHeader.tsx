'use client';

import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

const HALL_ROLES = ['Customer', 'Subject Clerk', 'Admin'];

/** Top bar for signed-in pages. Add a link here when a new screen exists. */
export function AppHeader() {
  const { user, logout } = useAuth();
  if (!user) return null;

  return (
    <header className="border-b border-t-4 border-slate-200 border-t-oxblood bg-white text-slate-900">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <span className="font-extrabold text-oxblood">BPS Services</span>
        <nav className="flex gap-4 text-sm">
          <Link href="/dashboard" className="hover:underline">Dashboard</Link>
          {HALL_ROLES.includes(user.role) ? <Link href="/halls" className="hover:underline">Halls</Link> : null}
        </nav>
        <div className="ml-auto flex items-center gap-3 text-sm">
          <span className="text-slate-600">{user.username} · {user.role}</span>
          <button
            type="button"
            onClick={() => void logout()}
            className="rounded-full border-2 border-oxblood px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-oxblood hover:bg-oxblood hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-garnet"
          >
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
