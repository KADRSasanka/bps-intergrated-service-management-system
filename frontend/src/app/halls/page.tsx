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
    <div className="min-h-screen bg-mist text-slate-900">
      <AppHeader />
      <main className="mx-auto max-w-5xl p-4">
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-oxblood">Halls</h1>
        <p className="mt-1 text-sm text-slate-600">Choose a hall to see when it is booked and to request a reservation.</p>

        {loading ? <p className="mt-6 text-slate-600">Loading halls…</p> : null}

        {error ? (
          <div role="alert" className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <p>{errorMessage(error)}</p>
            <button type="button" onClick={() => setReload((n) => n + 1)} className="mt-2 font-medium underline">
              Try again
            </button>
          </div>
        ) : null}

        {halls && halls.length === 0 ? <p className="mt-6 text-slate-600">No halls are available right now.</p> : null}

        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {halls?.map((hall) => (
            <li key={hall.hallId} className="flex flex-col rounded-2xl bg-white p-5 shadow">
              <h2 className="text-lg font-semibold">{hall.name}</h2>
              <p className="mt-1 text-sm text-slate-600">Seats up to {hall.capacity}</p>
              <p className="mt-1 text-sm">
                {formatMoney(hall.rentalCharge)} <span className="text-slate-600">{CHARGE_BASIS_LABEL[hall.chargeBasis]}</span>
              </p>
              {hall.description ? <p className="mt-2 text-sm text-slate-700">{hall.description}</p> : null}
              <Link
                href={`/halls/${hall.hallId}`}
                className="mt-4 inline-block self-start rounded-full bg-oxblood px-4 py-2 text-sm font-bold uppercase tracking-wider text-white hover:bg-garnet-deep focus:outline-none focus-visible:ring-2 focus-visible:ring-garnet focus-visible:ring-offset-2"
              >
                View and reserve
              </Link>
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
