'use client';

// Temporary developer page: proves login, error handling, mappers and mocks work.
// Replace it with the real screens.

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useAsync } from '@/hooks/useAsync';
import { listServices } from '@/lib/api/endpoints/services';
import { getHallAvailability, listHalls } from '@/lib/api/endpoints/halls';
import { createReservation } from '@/lib/api/endpoints/reservations';
import { errorMessage, isApiError } from '@/lib/api/errors';

export default function Home() {
  const { user, ready, login, logout } = useAuth();
  const [username, setUsername] = useState('clerk1');
  const [password, setPassword] = useState('Password@123');
  const [message, setMessage] = useState('');

  const services = useAsync(() => (user ? listServices() : Promise.resolve([])), `services-${user?.userId ?? 'none'}`);
  const halls = useAsync(() => listHalls(), 'halls');
  const booked = useAsync(() => getHallAvailability(1, '2026-12-01', '2026-12-31'), 'booked-1');

  if (!ready) return <main className="p-8">Loading…</main>;

  const run = async (fn: () => Promise<unknown>, ok: string) => {
    try {
      await fn();
      setMessage(ok);
    } catch (e) {
      setMessage(isApiError(e) ? `${e.status} ${e.code}: ${e.message}` : errorMessage(e));
    }
  };

  const book = (start: string, end: string, crowd: number) =>
    run(
      () => createReservation({ customerId: 1, hallId: 1, purpose: 'Test', expectedCrowd: crowd, startDatetime: start, endDatetime: end }),
      'Reservation created (Pending).',
    );

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-8 text-sm">
      <h1 className="text-2xl font-semibold">BPS ISMS: API check</h1>
      <p>API: {process.env.NEXT_PUBLIC_API_URL} · mocks: {process.env.NEXT_PUBLIC_USE_MOCKS === 'true' ? 'ON' : 'off'}</p>

      <section className="space-y-2">
        <h2 className="font-semibold">Session</h2>
        {user ? (
          <div className="flex items-center gap-3">
            <span>{user.username} · {user.role}{user.customerId ? ` · customer ${user.customerId}` : ''}</span>
            <button className="rounded border px-3 py-1" onClick={() => run(logout, 'Signed out.')}>Sign out</button>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            <input className="rounded border px-2 py-1" value={username} onChange={(e) => setUsername(e.target.value)} />
            <input className="rounded border px-2 py-1" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button className="rounded border px-3 py-1" onClick={() => run(() => login(username, password), 'Signed in.')}>Sign in</button>
          </div>
        )}
      </section>

      <section className="space-y-2">
        <h2 className="font-semibold">Services (needs sign-in)</h2>
        {services.error ? <p className="text-red-600">{errorMessage(services.error)}</p> : null}
        <ul className="list-disc pl-5">
          {(services.data ?? []).map((s) => (
            <li key={s.serviceCode}>{s.serviceCode} · {s.serviceName} · {s.targetDays} days · Rs. {s.fee}</li>
          ))}
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="font-semibold">Halls</h2>
        <ul className="list-disc pl-5">
          {(halls.data ?? []).map((h) => (
            <li key={h.hallId}>{h.name} · capacity {h.capacity} · Rs. {h.rentalCharge} {h.chargeBasis}</li>
          ))}
        </ul>
        <p>Main Hall booked: {(booked.data ?? []).map((b) => `${b.start} to ${b.end}`).join(', ') || 'none'}</p>
      </section>

      <section className="space-y-2">
        <h2 className="font-semibold">Error handling</h2>
        <div className="flex flex-wrap gap-2">
          <button className="rounded border px-3 py-1" onClick={() => book('2026-12-21T09:00:00', '2026-12-21T13:00:00', 100)}>Free slot (ok)</button>
          <button className="rounded border px-3 py-1" onClick={() => book('2026-12-20T11:00:00', '2026-12-20T15:00:00', 100)}>Overlap (409)</button>
          <button className="rounded border px-3 py-1" onClick={() => book('2026-12-22T09:00:00', '2026-12-22T13:00:00', 900)}>Too many people (422)</button>
        </div>
        {message ? <p className="rounded bg-gray-100 p-2 dark:bg-gray-800">{message}</p> : null}
      </section>
    </main>
  );
}
