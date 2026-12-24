'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useMemo, useState, type FormEvent } from 'react';
import { AppHeader } from '@/components/AppHeader';
import { RequireAuth } from '@/components/RequireAuth';
import { StatusBadge } from '@/components/StatusBadge';
import { useAuth } from '@/context/AuthContext';
import { useAsync } from '@/hooks/useAsync';
import { getHallAvailability, listHalls } from '@/lib/api/endpoints/halls';
import { createReservation } from '@/lib/api/endpoints/reservations';
import { errorMessage, isApiError } from '@/lib/api/errors';
import {
  addDays,
  CHARGE_BASIS_LABEL,
  formatDateTime,
  formatMoney,
  toApiDateTime,
  toDateTimeInputValue,
  toDateValue,
} from '@/lib/format';
import type { BookedSlot, CreateReservationInput, Hall } from '@/types/domain';

const AVAILABILITY_DAYS = 60;

const card = 'rounded-2xl border border-slate-200/80 bg-white/70 p-5 shadow-[0_8px_30px_rgba(2,6,23,0.06)] backdrop-blur';
const pageStyle = {
  backgroundImage:
    'radial-gradient(ellipse 50% 40% at 0% 20%, rgba(114,2,30,0.07), transparent 70%), radial-gradient(ellipse 50% 40% at 100% 90%, rgba(49,46,129,0.08), transparent 70%)',
};
const bannerStyle = {
  backgroundImage:
    'radial-gradient(ellipse 60% 90% at 0% 0%, rgba(114,2,30,0.5), transparent 70%), radial-gradient(ellipse 50% 80% at 100% 100%, rgba(49,46,129,0.35), transparent 70%)',
};

interface FormState {
  customerId: string;
  purpose: string;
  expectedCrowd: string;
  start: string;
  end: string;
  special: string;
}

const EMPTY_FORM: FormState = { customerId: '', purpose: '', expectedCrowd: '', start: '', end: '', special: '' };

// Field names are the API's snake_case names (docs/api-contract.md)
const FIELD_KEYS = ['customer_id', 'purpose', 'expected_crowd', 'start_datetime', 'end_datetime', 'special_requirements'] as const;
type FieldKey = (typeof FIELD_KEYS)[number];
type FieldErrors = Partial<Record<FieldKey, string>>;

function validate(form: FormState, hall: Hall, isClerk: boolean): FieldErrors {
  const errors: FieldErrors = {};
  if (isClerk && !/^[1-9]\d*$/.test(form.customerId.trim())) errors.customer_id = 'Enter the customer number.';
  if (!form.purpose.trim()) errors.purpose = 'Enter the purpose of the event.';

  const crowd = Number(form.expectedCrowd);
  if (!form.expectedCrowd.trim() || !Number.isInteger(crowd) || crowd < 1) {
    errors.expected_crowd = 'Enter the expected number of people.';
  } else if (crowd > hall.capacity) {
    errors.expected_crowd = `This hall seats up to ${hall.capacity} people.`;
  }

  if (!form.start) errors.start_datetime = 'Choose the start date and time.';
  else if (new Date(form.start) < new Date()) errors.start_datetime = 'Choose a start time in the future.';

  if (!form.end) errors.end_datetime = 'Choose the end date and time.';
  else if (form.start && new Date(form.end) <= new Date(form.start)) errors.end_datetime = 'The end must be after the start.';

  return errors;
}

/** Turns an API failure into field messages (or a banner when it is not about a field). */
function explain(e: unknown): { fields: FieldErrors; banner: string } {
  if (isApiError(e)) {
    const fields: FieldErrors = {};
    for (const key of FIELD_KEYS) {
      const message = e.fieldError(key);
      if (message) fields[key] = message;
    }
    if (e.code === 'CAPACITY_EXCEEDED') fields.expected_crowd = e.message;
    if (e.code === 'INVALID_DATE_RANGE') fields.end_datetime = e.message;
    if (e.code === 'HALL_ALREADY_BOOKED') fields.start_datetime = e.message;
    if (Object.keys(fields).length > 0) return { fields, banner: '' };
  }
  return { fields: {}, banner: errorMessage(e) };
}

const inputClass = (hasError: boolean) =>
  `mt-1 block w-full rounded-xl border bg-white px-3 py-2.5 text-slate-900 shadow-[inset_0_1px_3px_rgba(2,6,23,0.08)] focus:outline-none focus-visible:ring-2 focus-visible:ring-garnet ${
    hasError ? 'border-red-500' : 'border-slate-300'
  }`;

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">{label}</label>
      {children}
      {error ? <p id={`${id}-error`} className="mt-1 text-sm text-red-600">{error}</p> : null}
    </div>
  );
}

function ReservationForm({ hall, slots, isClerk }: { hall: Hall; slots: BookedSlot[]; isClerk: boolean }) {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [banner, setBanner] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [createdId, setCreatedId] = useState<number | null>(null);

  const set = (key: keyof FormState) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  // Warning only: a Pending request holds nothing. The clerk checks for overlaps when approving.
  const overlapping = useMemo(() => {
    if (!form.start || !form.end) return null;
    const start = new Date(form.start);
    const end = new Date(form.end);
    if (!(end > start)) return null;
    return slots.find((s) => start < new Date(s.end) && end > new Date(s.start)) ?? null;
  }, [form.start, form.end, slots]);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    const errors = validate(form, hall, isClerk);
    setFieldErrors(errors);
    setBanner('');
    setCreatedId(null);
    if (Object.keys(errors).length > 0) return;

    const input: CreateReservationInput = {
      customerId: isClerk ? Number(form.customerId) : undefined,
      hallId: hall.hallId,
      purpose: form.purpose.trim(),
      expectedCrowd: Number(form.expectedCrowd),
      startDatetime: toApiDateTime(form.start),
      endDatetime: toApiDateTime(form.end),
      specialRequirements: form.special.trim() || undefined,
    };

    setSubmitting(true);
    try {
      const created = await createReservation(input);
      setCreatedId(created.requestId);
      setForm(EMPTY_FORM);
    } catch (err) {
      const { fields, banner: message } = explain(err);
      setFieldErrors(fields);
      setBanner(message);
    } finally {
      setSubmitting(false);
    }
  };

  const minStart = toDateTimeInputValue(new Date());

  return (
    <form onSubmit={onSubmit} noValidate className={`space-y-4 ${card}`}>
      <h2 className="text-lg font-semibold">Request a reservation</h2>

      {createdId !== null ? (
        <p role="status" className="rounded-xl border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800">
          Request #{createdId} was submitted and is <StatusBadge status="Pending" />. The Sabha will confirm it after approval and the advance payment.
        </p>
      ) : null}

      {banner ? (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{banner}</p>
      ) : null}

      {isClerk ? (
        <Field id="customerId" label="Customer number" error={fieldErrors.customer_id}>
          <input id="customerId" inputMode="numeric" value={form.customerId} onChange={set('customerId')}
            aria-invalid={Boolean(fieldErrors.customer_id)} aria-describedby={fieldErrors.customer_id ? 'customerId-error' : undefined}
            className={inputClass(Boolean(fieldErrors.customer_id))} />
        </Field>
      ) : null}

      <Field id="purpose" label="Purpose of the event" error={fieldErrors.purpose}>
        <input id="purpose" maxLength={200} value={form.purpose} onChange={set('purpose')}
          aria-invalid={Boolean(fieldErrors.purpose)} aria-describedby={fieldErrors.purpose ? 'purpose-error' : undefined}
          className={inputClass(Boolean(fieldErrors.purpose))} />
      </Field>

      <Field id="expectedCrowd" label={`Expected number of people (up to ${hall.capacity})`} error={fieldErrors.expected_crowd}>
        <input id="expectedCrowd" type="number" min={1} value={form.expectedCrowd} onChange={set('expectedCrowd')}
          aria-invalid={Boolean(fieldErrors.expected_crowd)} aria-describedby={fieldErrors.expected_crowd ? 'expectedCrowd-error' : undefined}
          className={inputClass(Boolean(fieldErrors.expected_crowd))} />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="start" label="Starts" error={fieldErrors.start_datetime}>
          <input id="start" type="datetime-local" min={minStart} value={form.start} onChange={set('start')}
            aria-invalid={Boolean(fieldErrors.start_datetime)} aria-describedby={fieldErrors.start_datetime ? 'start-error' : undefined}
            className={inputClass(Boolean(fieldErrors.start_datetime))} />
        </Field>
        <Field id="end" label="Ends" error={fieldErrors.end_datetime}>
          <input id="end" type="datetime-local" min={form.start || minStart} value={form.end} onChange={set('end')}
            aria-invalid={Boolean(fieldErrors.end_datetime)} aria-describedby={fieldErrors.end_datetime ? 'end-error' : undefined}
            className={inputClass(Boolean(fieldErrors.end_datetime))} />
        </Field>
      </div>

      {overlapping ? (
        <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
          This time overlaps a booking ({formatDateTime(overlapping.start)} to {formatDateTime(overlapping.end)}). You can still
          send the request, but the Sabha may not be able to approve it.
        </p>
      ) : null}

      <Field id="special" label="Special requirements (optional)" error={fieldErrors.special_requirements}>
        <textarea id="special" rows={3} maxLength={500} value={form.special} onChange={set('special')}
          className={inputClass(Boolean(fieldErrors.special_requirements))} />
      </Field>

      <button type="submit" disabled={submitting}
        className="w-full rounded-full bg-oxblood px-4 py-3 font-bold uppercase tracking-wider text-white shadow-[0_6px_16px_rgba(114,2,30,0.25)] transition-colors hover:bg-garnet-deep focus:outline-none focus-visible:ring-2 focus-visible:ring-garnet focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60">
        {submitting ? 'Sending…' : 'Send request'}
      </button>
    </form>
  );
}

function HallDetail() {
  const { user } = useAuth();
  const params = useParams<{ hallId: string }>();
  const hallId = Number(params.hallId);

  const halls = useAsync(() => listHalls(), 'halls');
  const availability = useAsync(() => {
    const today = new Date();
    return getHallAvailability(hallId, toDateValue(today), toDateValue(addDays(today, AVAILABILITY_DAYS)));
  }, `availability-${hallId}`);

  if (!user) return null;
  const canReserve = user.role === 'Customer' || user.role === 'Subject Clerk';
  const hall = halls.data?.find((h) => h.hallId === hallId);

  return (
    <div className="min-h-screen bg-mist text-slate-900" style={pageStyle}>
      <AppHeader />
      <main className="mx-auto max-w-5xl p-4 sm:p-6">
        <Link href="/halls" className="text-sm font-medium text-garnet hover:underline">← All halls</Link>

        {halls.loading ? <p className="mt-4 text-slate-600">Loading…</p> : null}
        {halls.error ? (
          <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{errorMessage(halls.error)}</p>
        ) : null}
        {halls.data && !hall ? <p className="mt-4 text-slate-700">This hall was not found.</p> : null}

        {hall ? (
          <>
            <section className="mt-3 rounded-3xl bg-navy p-6 text-mist shadow-[0_18px_40px_rgba(2,6,23,0.2)] sm:p-8" style={bannerStyle}>
              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{hall.name}</h1>
              <p className="mt-2 text-sm text-slate-300">
                Seats up to {hall.capacity} · {formatMoney(hall.rentalCharge)} {CHARGE_BASIS_LABEL[hall.chargeBasis]}
              </p>
              {hall.description ? <p className="mt-2 text-sm text-slate-300">{hall.description}</p> : null}
            </section>

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <section className={card}>
                <h2 className="text-lg font-semibold">Booked times, next {AVAILABILITY_DAYS} days</h2>
                {availability.loading ? <p className="mt-2 text-sm text-slate-600">Loading…</p> : null}
                {availability.error ? (
                  <p role="alert" className="mt-2 text-sm text-red-700">{errorMessage(availability.error)}</p>
                ) : null}
                {availability.data && availability.data.length === 0 ? (
                  <p className="mt-2 text-sm text-slate-700">No bookings. The hall is free in this period.</p>
                ) : null}
                <ul className="mt-3 space-y-2 text-sm">
                  {availability.data?.map((slot) => (
                    <li key={`${slot.start}-${slot.end}`} className="rounded-lg border border-slate-200 border-l-4 border-l-garnet bg-white px-3 py-2">
                      {formatDateTime(slot.start)} to {formatDateTime(slot.end)}
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs text-slate-600">Only approved bookings are shown. Pending requests do not block a time.</p>
              </section>

              {canReserve ? (
                <ReservationForm hall={hall} slots={availability.data ?? []} isClerk={user.role === 'Subject Clerk'} />
              ) : (
                <p className={`${card} text-sm text-slate-600`}>Reservations are made by customers and the Subject Clerk.</p>
              )}
            </div>
          </>
        ) : null}
      </main>
    </div>
  );
}

export default function HallDetailPage() {
  return (
    <RequireAuth roles={['Customer', 'Subject Clerk', 'Admin']}>
      <HallDetail />
    </RequireAuth>
  );
}