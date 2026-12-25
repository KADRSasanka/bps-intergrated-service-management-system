'use client';

import Link from 'next/link';
import { useState } from 'react';
import { PageBanner, PageShell } from '@/components/PageShell';
import { RequireAuth } from '@/components/RequireAuth';
import { useAsync } from '@/hooks/useAsync';
import { listHalls } from '@/lib/api/endpoints/halls';
import { errorMessage } from '@/lib/api/errors';
import { CHARGE_BASIS_LABEL, formatMoney } from '@/lib/format';
import { card, cardHover, primaryLink } from '@/lib/ui';

function HallList() {
  const [reload, setReload] = useState(0);
  const { data: halls, error, loading } = useAsync(() => listHalls(), `halls-${reload}`);

  return (
    <PageShell>
      <PageBanner title="Halls" subtitle="Choose a hall to see when it is booked and to request a reservation." />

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
          <li key={hall.hallId} className={`flex flex-col p-5 ${card} ${cardHover}`}>
            <h2 className="text-lg font-semibold">{hall.name}</h2>
            <p className="mt-1 text-sm text-slate-600">Seats up to {hall.capacity}</p>
            <p className="mt-3 border-t border-slate-200 pt-3 text-sm">
              <span className="text-lg font-semibold text-oxblood">{formatMoney(hall.rentalCharge)}</span>{' '}
              <span className="text-slate-600">{CHARGE_BASIS_LABEL[hall.chargeBasis]}</span>
            </p>
            {hall.description ? <p className="mt-2 text-sm text-slate-700">{hall.description}</p> : null}
            <div className="mt-auto pt-4">
              <Link href={`/halls/${hall.hallId}`} className={primaryLink}>
                View and reserve
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </PageShell>
  );
}

export default function HallsPage() {
  return (
    <RequireAuth roles={['Customer', 'Subject Clerk', 'Admin']}>
      <HallList />
    </RequireAuth>
  );
}
