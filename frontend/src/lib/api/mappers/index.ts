// API (snake_case) -> UI (camelCase). If the API changes, fix it HERE and nowhere else.

import type {
  ApiAvailability,
  ApiCreated,
  ApiHall,
  ApiReservationRow,
  ApiService,
  ApiUser,
  Envelope,
} from '@/types/api';
import type { BookedSlot, Hall, Paged, Reservation, Service, User } from '@/types/domain';

export const mapUser = (u: ApiUser): User => ({
  userId: u.user_id,
  username: u.username,
  role: u.role,
  designation: u.designation,
  customerId: u.customer_id,
});

export const mapService = (s: ApiService): Service => ({
  serviceCode: s.service_code,
  serviceName: s.service_name,
  targetDays: s.target_days,
  fee: s.fee,
});

export const mapHall = (h: ApiHall): Hall => ({
  hallId: h.hall_id,
  name: h.name,
  capacity: h.capacity,
  rentalCharge: h.rental_charge,
  chargeBasis: h.charge_basis,
  description: h.description ?? '',
  photos: h.photos ?? [],
});

export const mapBookedSlots = (a: ApiAvailability): BookedSlot[] =>
  a.booked.map((b) => ({ start: b.start_datetime, end: b.end_datetime }));

export const mapReservation = (r: ApiReservationRow): Reservation => ({
  reservationId: r.reservation_id,
  bookingDate: r.booking_date,
  hallId: r.hall_id,
  hallName: r.hall_name,
  customerId: r.customer_id,
  customerName: r.customer_name,
  contactNo: r.contact_no,
  purpose: r.purpose,
  expectedCrowd: r.expected_crowd,
  startDatetime: r.start_datetime,
  endDatetime: r.end_datetime,
  status: r.status,
});

export const mapCreated = (c: ApiCreated) => ({
  requestId: c.request_id,
  status: c.status,
  reservationStatus: c.reservation_status,
});

export function mapPaged<A, T>(env: Envelope<A[]>, map: (a: A) => T): Paged<T> {
  return {
    items: env.data.map(map),
    meta: {
      page: env.meta?.page ?? 1,
      perPage: env.meta?.per_page ?? env.data.length,
      total: env.meta?.total ?? env.data.length,
    },
  };
}
