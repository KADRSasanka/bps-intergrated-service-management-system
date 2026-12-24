'use client';

import Link from 'next/link';
import { useState } from 'react';
import { AppHeader } from '@/components/AppHeader';
import { RequireAuth } from '@/components/RequireAuth';
import { useAsync } from '@/hooks/useAsync';
import { listHalls } from '@/lib/api/endpoints/halls';
import { errorMessage } from '@/lib/api/errors';
import { CHARGE_BASIS_LABEL, formatMoney } from '@/lib/format';

function HallList() {
  const [reload, setReload] = useState(0);
  const { data: halls, error, loading } = useAsync(() => listHalls(), `halls-${reload}`);

  return (
    <div
      className="min-h-screen bg-mist text-slate-900"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 50% 40% at 0% 20%, rgba(114,2,30,0.07), transparent 70%), radial-gradient(ellipse 50% 40% at 100% 90%, rgba(49,46,129,0.08), transparent 70%)',
      }}
    >
      <AppHeader />
      <main className="mx-auto max-w-5xl p-4 sm:p-6">
        <section className="rounded-3xl bg-navy p-6 text-mist shadow-[0_18px_40px_rgba(2,6,23,0.2)] sm:p-8" //mt-2 
          style={{ backgroundImage: 'radial-gradient(ellipse 60% 90% at 0% 0%, rgba(114,2,30,0.5), transparent 70%), radial-gradient(ellipse 50% 80% at 100% 100%, rgba(49,46,129,0.35), transparent 70%)' }}>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Halls</h1>
          <p className="mt-2 text-sm text-slate-300">Choose a hall to see when it is booked and to request a reservation.</p>
        </section>

        {loading ? <p className="mt-6 text-slate-600">Loading halls…</p> : null}

        {error ? (
          <div role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <p>{errorMessage(error)}</p>
            <button type="button" onClick={() => setReload((n) => n + 1)} className="mt-2 font-medium underline">
              Try again
            </button>
          </div>
        ) : null}

        {halls && halls.length === 0 ? <p className="mt-6 text-slate-600">No halls are available right now.</p> : null}

        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {halls?.map((hall) => (
            <li key={hall.hallId} className="flex flex-col rounded-2xl border border-slate-200/80 bg-white/70 p-5 shadow-[0_8px_30px_rgba(2,6,23,0.06)] backdrop-blur transition hover:border-garnet/40 hover:shadow-[0_12px_36px_rgba(2,6,23,0.12)]">
              <h2 className="text-lg font-semibold">{hall.name}</h2>
              <p className="mt-1 text-sm text-slate-600">Seats up to {hall.capacity}</p>
              <p className="mt-3 border-t border-slate-200 pt-3 text-sm">
                <span className="text-lg font-semibold text-oxblood">{formatMoney(hall.rentalCharge)}</span>{' '}
                <span className="text-slate-600">{CHARGE_BASIS_LABEL[hall.chargeBasis]}</span>
              </p>
              {hall.description ? <p className="mt-2 text-sm text-slate-700">{hall.description}</p> : null}
              <div className="mt-auto pt-4">
                <Link
                  href={`/halls/${hall.hallId}`}
                  className="inline-block rounded-full bg-oxblood px-4 py-2 text-sm font-bold uppercase tracking-wider text-white shadow-[0_6px_16px_rgba(114,2,30,0.25)] transition-colors hover:bg-garnet-deep focus:outline-none focus-visible:ring-2 focus-visible:ring-garnet focus-visible:ring-offset-2"
                >
                  View and reserve
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}

export default function HallsPage() {
  return (
    <RequireAuth roles={['Customer', 'Subject Clerk', 'Admin']}>
      <HallList />
    </RequireAuth>
  );
}