'use client';

import Link from 'next/link';
import { AppHeader } from '@/components/AppHeader';
import { RequireAuth } from '@/components/RequireAuth';
import { useAuth } from '@/context/AuthContext';

function DashboardContent() {
  const { user } = useAuth();
  if (!user) return null;

  const canSeeHalls = ['Customer', 'Subject Clerk', 'Admin'].includes(user.role);

  return (
    <div className="min-h-screen bg-mist text-slate-900">
      <AppHeader />
      <main className="mx-auto max-w-5xl p-4">
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-oxblood">Welcome, {user.username}</h1>
        <dl className="mt-3 space-y-1 text-sm">
          <div className="flex gap-2"><dt className="w-28 text-slate-500">Role</dt><dd>{user.role}</dd></div>
          {user.designation ? (
            <div className="flex gap-2"><dt className="w-28 text-slate-500">Designation</dt><dd>{user.designation}</dd></div>
          ) : null}
          {user.customerId ? (
            <div className="flex gap-2"><dt className="w-28 text-slate-500">Customer no.</dt><dd>{user.customerId}</dd></div>
          ) : null}
        </dl>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {canSeeHalls ? (
            <Link href="/halls" className="rounded-2xl bg-white p-5 shadow hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-garnet">
              <h2 className="font-semibold">Halls and reservations</h2>
              <p className="mt-1 text-sm text-slate-600">See halls, check availability and request a reservation.</p>
            </Link>
          ) : (
            <p className="rounded-2xl bg-white p-5 text-sm text-slate-600 shadow">Your screens are coming next.</p>
          )}
        </div>
      </main>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <RequireAuth>
      <DashboardContent />
    </RequireAuth>
  );
}
