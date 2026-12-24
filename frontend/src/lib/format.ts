import type { HallChargeBasis } from '@/types/domain';

const money = new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR' });
export const formatMoney = (value: number) => money.format(value);

export const CHARGE_BASIS_LABEL: Record<HallChargeBasis, string> = {
  PerHour: 'per hour',
  PerDay: 'per day',
  PerEvent: 'per event',
};

const dateTime = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

/** "2026-12-20T09:00:00" (Sri Lanka local time, no offset) -> "20 Dec 2026, 09:00" */
export const formatDateTime = (local: string) => dateTime.format(new Date(local));

const pad = (n: number) => String(n).padStart(2, '0');

/** Date -> "2026-12-20" in the browser's local time. */
export const toDateValue = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Date -> "2026-12-20T09:30" (the format of <input type="datetime-local">). */
export const toDateTimeInputValue = (d: Date) => `${toDateValue(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

export const addDays = (d: Date, days: number) => {
  const copy = new Date(d);
  copy.setDate(copy.getDate() + days);
  return copy;
};

/** datetime-local gives "2026-12-20T09:30"; the API wants seconds: "2026-12-20T09:30:00". */
export const toApiDateTime = (value: string) => (value.length === 16 ? `${value}:00` : value);
