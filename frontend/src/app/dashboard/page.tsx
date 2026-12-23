'use client';

import { RequireAuth } from '@/components/RequireAuth';
import { useAuth } from '@/context/AuthContext';

// Placeholder screen so there is somewhere to land after login.
// Replace it with the real role screens (see "Next screens" in frontend-setup.md).
function DashboardContent() {
  const { user, logout } = useAuth();
  if (!user) return null;

  return (
    <main className="min-h-screen bg-slate-100 p-6 text-slate-900">
      <div className="mx-auto max-w-xl rounded-xl bg-white p-6 shadow">
        <h1 className="text-xl font-semibold">Welcome, {user.username}</h1>
        <dl className="mt-4 space-y-1 text-sm">
          <div className="flex gap-2"><dt className="w-28 text-slate-500">Role</dt><dd>{user.role}</dd></div>
          {user.designation ? (
            <div className="flex gap-2"><dt className="w-28 text-slate-500">Designation</dt><dd>{user.designation}</dd></div>
          ) : null}
          {user.customerId ? (
            <div className="flex gap-2"><dt className="w-28 text-slate-500">Customer no.</dt><dd>{user.customerId}</dd></div>
          ) : null}
        </dl>
        <button
          type="button"
          onClick={() => void logout()}
          className="mt-6 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          Sign out
        </button>
      </div>
    </main>
  );
}

export default function DashboardPage() {
  return (
    <RequireAuth>
      <DashboardContent />
    </RequireAuth>
  );
}
