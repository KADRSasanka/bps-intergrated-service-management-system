'use client';

import { useState, type FormEvent } from 'react';
import { PageBanner, PageShell } from '@/components/PageShell';
import { RequireAuth } from '@/components/RequireAuth';
import { StatusBadge } from '@/components/StatusBadge';
import { useAuth } from '@/context/AuthContext';
import { useAsync } from '@/hooks/useAsync';
import { approveReservation, cancelReservation, listReservations } from '@/lib/api/endpoints/reservations';
import { errorMessage, isApiError } from '@/lib/api/errors';
import { formatDateTime } from '@/lib/format';
import { card, fieldClass, outlineButton, primaryButton } from '@/lib/ui';
import type { Reservation, ReservationStatus } from '@/types/domain';

type StatusFilter = '' | ReservationStatus;

const FILTERS: { value: StatusFilter; label: string }[] = [
  { value: 'Pending', label: 'Pending (to approve)' },
  { value: 'Approved', label: 'Approved (waiting for advance)' },
  { value: 'Confirmed', label: 'Confirmed' },
  { value: 'Cancelled', label: 'Cancelled' },
  { value: '', label: 'All' },
];

type Mode = 'none' | 'approve' | 'confirm' | 'cancel';

const AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/;

function ReservationCard({
  r,
  canAct,
  onChanged,
}: {
  r: Reservation;
  canAct: boolean;
  onChanged: (message: string) => void;
}) {
  const [mode, setMode] = useState<Mode>('none');
  const [amount, setAmount] = useState('');
  const [receipt, setReceipt] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const reset = () => {
    setMode('none');
    setAmount('');
    setReceipt('');
    setError('');
  };

  const run = async (task: () => Promise<string>) => {
    setBusy(true);
    setError('');
    try {
      const message = await task();
      reset();
      onChanged(message);
    } catch (e) {
      if (isApiError(e) && e.code === 'INVALID_STATUS') {
        onChanged(`Reservation #${r.reservationId} had already changed, so the list was refreshed.`);
      } else {
        setError(errorMessage(e)); // includes "The hall is already booked for this period."
      }
    } finally {
      setBusy(false);
    }
  };

  const onApprove = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const hasAmount = amount.trim() !== '';
    if (mode === 'confirm' && !hasAmount) return setError('Enter the advance payment amount.');
    if (hasAmount && (!AMOUNT_PATTERN.test(amount.trim()) || Number(amount) <= 0)) {
      return setError('Enter the amount as a number, for example 5000 or 5000.50.');
    }
    if (receipt.length > 30) return setError('The receipt number can have up to 30 characters.');

    void run(async () => {
      await approveReservation(r.reservationId, {
        advanceAmount: hasAmount ? Number(amount) : undefined,
        receiptNo: receipt.trim() || undefined,
      });
      return hasAmount
        ? `Reservation #${r.reservationId} is confirmed.`
        : `Reservation #${r.reservationId} is approved. Record the advance payment to confirm it.`;
    });
  };

  const onCancel = () =>
    void run(async () => {
      await cancelReservation(r.reservationId);
      return `Reservation #${r.reservationId} was cancelled.`;
    });

  const canCancel = r.status !== 'Cancelled';

  return (
    <li className={`${card} p-5`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-600">Reservation #{r.reservationId}</p>
          <h2 className="mt-1 text-lg font-semibold text-slate-900">{r.hallName}</h2>
        </div>
        <StatusBadge status={r.status} />
      </div>

      <dl className="mt-3 grid gap-x-6 gap-y-1.5 border-t border-slate-200 pt-3 text-sm sm:grid-cols-2">
        <div><dt className="inline text-slate-600">When: </dt><dd className="inline">{formatDateTime(r.startDatetime)} to {formatDateTime(r.endDatetime)}</dd></div>
        <div><dt className="inline text-slate-600">People: </dt><dd className="inline">{r.expectedCrowd}</dd></div>
        <div><dt className="inline text-slate-600">Customer: </dt><dd className="inline">{r.customerName} (no. {r.customerId})</dd></div>
        <div><dt className="inline text-slate-600">Phone: </dt><dd className="inline">{r.contactNo}</dd></div>
        <div className="sm:col-span-2"><dt className="inline text-slate-600">Purpose: </dt><dd className="inline">{r.purpose}</dd></div>
      </dl>

      {canAct && r.status !== 'Cancelled' && mode === 'none' ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {r.status === 'Pending' ? (
            <button type="button" className={primaryButton} onClick={() => setMode('approve')}>Approve</button>
          ) : null}
          {r.status === 'Approved' ? (
            <button type="button" className={primaryButton} onClick={() => setMode('confirm')}>Record advance and confirm</button>
          ) : null}
          {canCancel ? (
            <button type="button" className={outlineButton} onClick={() => setMode('cancel')}>Cancel reservation</button>
          ) : null}
        </div>
      ) : null}

      {mode === 'approve' || mode === 'confirm' ? (
        <form onSubmit={onApprove} noValidate className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-mist/70 p-4">
          <p className="text-sm text-slate-700">
            {mode === 'approve'
              ? 'Approving checks that the hall is free. Add the advance payment to confirm in one step, or leave it empty and confirm later.'
              : 'The reservation is confirmed once the advance payment is recorded.'}
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor={`amount-${r.reservationId}`} className="block text-sm font-medium">
                Advance payment (LKR){mode === 'approve' ? ' (optional)' : ''}
              </label>
              <input id={`amount-${r.reservationId}`} inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} className={fieldClass()} />
            </div>
            <div>
              <label htmlFor={`receipt-${r.reservationId}`} className="block text-sm font-medium">Receipt number (optional)</label>
              <input id={`receipt-${r.reservationId}`} maxLength={30} value={receipt} onChange={(e) => setReceipt(e.target.value)} className={fieldClass()} />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={busy} className={primaryButton}>
              {busy ? 'Saving…' : mode === 'approve' && amount.trim() === '' ? 'Approve' : 'Approve and confirm'}
            </button>
            <button type="button" disabled={busy} className={outlineButton} onClick={reset}>Back</button>
          </div>
        </form>
      ) : null}

      {mode === 'cancel' ? (
        <div className="mt-4 rounded-xl bg-blush p-4">
          <p className="text-sm text-slate-900">Cancel reservation #{r.reservationId}? This cannot be undone.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" disabled={busy} onClick={onCancel} className={primaryButton}>{busy ? 'Cancelling…' : 'Yes, cancel it'}</button>
            <button type="button" disabled={busy} onClick={reset} className={outlineButton}>Keep it</button>
          </div>
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      ) : null}
    </li>
  );
}

function ReservationQueue() {
  const { user } = useAuth();
  const [status, setStatus] = useState<StatusFilter>('Pending');
  const [date, setDate] = useState('');
  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0);
  const [notice, setNotice] = useState('');

  const { data, error, loading } = useAsync(
    () => listReservations({ status: status || undefined, date: date || undefined, page }),
    `reservations-${status}-${date}-${page}-${reload}`,
  );

  if (!user) return null;
  const canAct = user.role === 'Subject Clerk';
  const totalPages = data ? Math.max(1, Math.ceil(data.meta.total / Math.max(1, data.meta.perPage))) : 1;

  return (
    <PageShell>
      <PageBanner
        title="Hall reservations"
        subtitle={canAct ? 'Approve requests, record advance payments and cancel reservations.' : 'You can view reservations. Only the Subject Clerk can change them.'}
      />

      <div className={`mt-6 flex flex-wrap items-end gap-4 p-4 ${card}`}>
        <div>
          <label htmlFor="status" className="block text-sm font-medium">Show</label>
          <select id="status" value={status} onChange={(e) => { setStatus(e.target.value as StatusFilter); setPage(1); }} className={fieldClass()}>
            {FILTERS.map((f) => <option key={f.label} value={f.value}>{f.label}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="date" className="block text-sm font-medium">Event date</label>
          <input id="date" type="date" value={date} onChange={(e) => { setDate(e.target.value); setPage(1); }} className={fieldClass()} />
        </div>
        <button type="button" onClick={() => { setDate(''); setPage(1); }} className={outlineButton}>Clear date</button>
        <button type="button" onClick={() => setReload((n) => n + 1)} className={outlineButton}>Refresh</button>
      </div>

      {notice ? <p role="status" className="mt-4 rounded-xl border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800">{notice}</p> : null}

      {loading ? <p className="mt-6 text-slate-600">Loading…</p> : null}
      {error ? (
        <p role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{errorMessage(error)}</p>
      ) : null}
      {data && data.items.length === 0 ? <p className="mt-6 text-slate-700">No reservations match.</p> : null}

      <ul className="mt-4 space-y-4">
        {data?.items.map((r) => (
          <ReservationCard
            key={r.reservationId}
            r={r}
            canAct={canAct}
            onChanged={(message) => { setNotice(message); setReload((n) => n + 1); }}
          />
        ))}
      </ul>

      {data && totalPages > 1 ? (
        <nav aria-label="Pages" className="mt-6 flex items-center justify-between text-sm">
          <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className={outlineButton}>Previous</button>
          <span>Page {page} of {totalPages} · {data.meta.total} reservations</span>
          <button type="button" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className={outlineButton}>Next</button>
        </nav>
      ) : null}
    </PageShell>
  );
}

export default function ClerkReservationsPage() {
  return (
    <RequireAuth roles={['Subject Clerk', 'Admin']}>
      <ReservationQueue />
    </RequireAuth>
  );
}
