import { http, HttpResponse } from 'msw';
import { MOCK_PASSWORD, mockBooked, mockHalls, mockServices, mockUsers } from './data';

const API = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/api/v1').replace(/\/+$/, '');

const fail = (status: number, code: string, message: string, errors?: Record<string, string[]>) =>
  HttpResponse.json({ message, code, ...(errors ? { errors } : {}) }, { status });

// token format in mock mode: "mock-<username>"
function userFrom(request: Request) {
  const token = request.headers.get('authorization')?.replace('Bearer ', '') ?? '';
  return mockUsers[token.replace('mock-', '')];
}

let nextRequestId = 100;

export const handlers = [
  http.post(`${API}/auth/login`, async ({ request }) => {
    const { username, password } = (await request.json()) as { username: string; password: string };
    const user = mockUsers[username];
    if (!user || password !== MOCK_PASSWORD) return fail(401, 'INVALID_CREDENTIALS', 'Invalid username or password.');
    return HttpResponse.json({ data: { token: `mock-${username}`, user } });
  }),

  http.get(`${API}/auth/me`, ({ request }) => {
    const user = userFrom(request);
    return user ? HttpResponse.json({ data: user }) : fail(401, 'UNAUTHENTICATED', 'Please sign in.');
  }),

  http.post(`${API}/auth/logout`, () => new HttpResponse(null, { status: 204 })),

  http.get(`${API}/services`, ({ request }) =>
    userFrom(request) ? HttpResponse.json({ data: mockServices }) : fail(401, 'UNAUTHENTICATED', 'Please sign in.'),
  ),

  http.get(`${API}/halls`, () => HttpResponse.json({ data: mockHalls })),

  http.get(`${API}/halls/:id/availability`, ({ params }) => {
    const id = Number(params.id);
    if (!mockBooked[id]) return fail(404, 'NOT_FOUND', 'Hall not found or inactive.');
    return HttpResponse.json({ data: { hall_id: id, booked: mockBooked[id] } });
  }),

  http.post(`${API}/reservations`, async ({ request }) => {
    if (!userFrom(request)) return fail(401, 'UNAUTHENTICATED', 'Please sign in.');
    const b = (await request.json()) as {
      hall_id: number; expected_crowd: number; start_datetime: string; end_datetime: string;
    };
    const hall = mockHalls.find((h) => h.hall_id === b.hall_id);
    if (!hall) return fail(404, 'NOT_FOUND', 'Hall not found or inactive.');
    if (b.end_datetime <= b.start_datetime) return fail(422, 'INVALID_DATE_RANGE', 'End time must be after start time.');
    if (b.expected_crowd > hall.capacity) return fail(422, 'CAPACITY_EXCEEDED', 'Expected crowd exceeds hall capacity.');
    // the real API only checks overlap at approval; the mock does it here so the error can be demonstrated
    const clash = mockBooked[b.hall_id].some((s) => b.start_datetime < s.end_datetime && b.end_datetime > s.start_datetime);
    if (clash) return fail(409, 'HALL_ALREADY_BOOKED', 'The hall is already booked for this period.');
    return HttpResponse.json(
      { data: { request_id: nextRequestId++, status: 'Pending', reservation_status: 'Pending' } },
      { status: 201 },
    );
  }),
];
