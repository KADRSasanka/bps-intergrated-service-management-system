import { http, HttpResponse } from 'msw';
import { mockBooked, mockUsers } from './data';

const API = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/api/v1').replace(/\/+$/, '');

const fail = (status: number, code: string, message: string) => HttpResponse.json({ message, code }, { status });

function roleOf(request: Request) {
  const token = request.headers.get('authorization')?.replace('Bearer ', '') ?? '';
  return mockUsers[token.replace('mock-', '')]?.role;
}

type Status = 'Pending' | 'Approved' | 'Confirmed' | 'Cancelled';
interface Row {
  reservation_id: number; hall_id: number; hall_name: string; customer_id: number; customer_name: string;
  contact_no: string; purpose: string; expected_crowd: number; start_datetime: string; end_datetime: string; status: Status;
}

// #101 overlaps the booked slot in data.ts, so approving it shows HALL_ALREADY_BOOKED
const rows: Row[] = [
  { reservation_id: 101, hall_id: 1, hall_name: 'Main Hall', customer_id: 1, customer_name: 'Test Customer One', contact_no: '0711234567', purpose: 'Wedding reception', expected_crowd: 250, start_datetime: '2026-12-20T11:00:00', end_datetime: '2026-12-20T15:00:00', status: 'Pending' },
  { reservation_id: 102, hall_id: 2, hall_name: 'Mini Hall', customer_id: 2, customer_name: 'Test Customer Two', contact_no: '0722222222', purpose: 'Birthday party', expected_crowd: 60, start_datetime: '2027-01-05T10:00:00', end_datetime: '2027-01-05T14:00:00', status: 'Pending' },
  { reservation_id: 103, hall_id: 3, hall_name: 'Sports Ground', customer_id: 3, customer_name: 'Test Customer Three', contact_no: '0733333333', purpose: 'School sports meet', expected_crowd: 900, start_datetime: '2027-01-12T08:00:00', end_datetime: '2027-01-12T17:00:00', status: 'Approved' },
  { reservation_id: 104, hall_id: 2, hall_name: 'Mini Hall', customer_id: 1, customer_name: 'Test Customer One', contact_no: '0711234567', purpose: 'Training day', expected_crowd: 40, start_datetime: '2027-01-20T09:00:00', end_datetime: '2027-01-20T12:00:00', status: 'Confirmed' },
  { reservation_id: 105, hall_id: 1, hall_name: 'Main Hall', customer_id: 2, customer_name: 'Test Customer Two', contact_no: '0722222222', purpose: 'Meeting', expected_crowd: 80, start_datetime: '2027-01-25T09:00:00', end_datetime: '2027-01-25T11:00:00', status: 'Cancelled' },
];

const order: Record<Status, number> = { Pending: 0, Approved: 1, Confirmed: 2, Cancelled: 3 };

function clashes(r: Row) {
  const blocking = (x: Row) => x.status === 'Approved' || x.status === 'Confirmed';
  const fixed = (mockBooked[r.hall_id] ?? []).some((s) => r.start_datetime < s.end_datetime && r.end_datetime > s.start_datetime);
  return fixed || rows.some((x) => x !== r && x.hall_id === r.hall_id && blocking(x) && r.start_datetime < x.end_datetime && r.end_datetime > x.start_datetime);
}

export const clerkHandlers = [
  http.get(`${API}/reservations`, ({ request }) => {
    const role = roleOf(request);
    if (!role) return fail(401, 'UNAUTHENTICATED', 'Please sign in.');
    if (role !== 'Subject Clerk' && role !== 'Admin') return fail(403, 'FORBIDDEN', 'You are not allowed to do that.');
    const q = new URL(request.url).searchParams;
    const status = q.get('status');
    const date = q.get('date');
    const page = Number(q.get('page') ?? 1);
    const perPage = 25;
    const list = rows
      .filter((r) => (!status || r.status === status) && (!date || r.start_datetime.startsWith(date)))
      .sort((a, b) => order[a.status] - order[b.status] || a.start_datetime.localeCompare(b.start_datetime));
    const data = list.slice((page - 1) * perPage, page * perPage).map((r) => ({ ...r, booking_date: r.start_datetime.slice(0, 10) }));
    return HttpResponse.json({ data, meta: { page, per_page: perPage, total: list.length } });
  }),

  http.post(`${API}/reservations/:id/approve`, async ({ request, params }) => {
    const role = roleOf(request);
    if (!role) return fail(401, 'UNAUTHENTICATED', 'Please sign in.');
    if (role !== 'Subject Clerk') return fail(403, 'FORBIDDEN', 'You are not allowed to do that.');
    const r = rows.find((x) => x.reservation_id === Number(params.id));
    if (!r) return fail(404, 'NOT_FOUND', 'Reservation not found.');
    const body = (await request.json().catch(() => ({}))) as { advance_amount?: number };
    if (r.status !== 'Pending' && r.status !== 'Approved') return fail(409, 'INVALID_STATUS', 'Only Pending or Approved reservations can be approved or confirmed.');
    if (r.status === 'Approved' && !body.advance_amount) return fail(422, 'ADVANCE_REQUIRED', 'Advance payment is required to confirm the reservation.');
    if (r.status === 'Pending') {
      if (clashes(r)) return fail(409, 'HALL_ALREADY_BOOKED', 'The hall is already booked for this period.');
      r.status = 'Approved';
    }
    if (body.advance_amount) r.status = 'Confirmed';
    return HttpResponse.json({ data: { request_id: r.reservation_id, reservation_status: r.status } });
  }),

  http.post(`${API}/reservations/:id/cancel`, ({ request, params }) => {
    const role = roleOf(request);
    if (!role) return fail(401, 'UNAUTHENTICATED', 'Please sign in.');
    if (role !== 'Subject Clerk') return fail(403, 'FORBIDDEN', 'You are not allowed to do that.');
    const r = rows.find((x) => x.reservation_id === Number(params.id));
    if (!r) return fail(404, 'NOT_FOUND', 'Reservation not found.');
    if (r.status === 'Cancelled') return fail(409, 'INVALID_STATUS', 'The reservation is already cancelled.');
    r.status = 'Cancelled';
    return HttpResponse.json({ data: { request_id: r.reservation_id, reservation_status: r.status } });
  }),
];
