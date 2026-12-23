import { request } from '../client';
import { mapCreated, mapPaged, mapReservation } from '../mappers';
import type { ApiCreated, ApiReservationRow, Envelope } from '@/types/api';
import type { CreateReservationInput, Paged, Reservation, ReservationStatus } from '@/types/domain';

export async function createReservation(input: CreateReservationInput) {
  const res = await request<Envelope<ApiCreated>>('/reservations', { method: 'POST', body: input });
  return mapCreated(res.data);
}

export interface ReservationFilter {
  date?: string;
  hallId?: number;
  status?: ReservationStatus;
  page?: number;
}

export async function listReservations(filter: ReservationFilter = {}): Promise<Paged<Reservation>> {
  const res = await request<Envelope<ApiReservationRow[]>>('/reservations', {
    query: { date: filter.date, hall_id: filter.hallId, status: filter.status, page: filter.page },
  });
  return mapPaged(res, mapReservation);
}

/** With advanceAmount the reservation is also Confirmed. */
export async function approveReservation(id: number, input: { advanceAmount?: number; receiptNo?: string } = {}) {
  const res = await request<Envelope<{ request_id: number; reservation_status: ReservationStatus }>>(
    `/reservations/${id}/approve`,
    { method: 'POST', body: input },
  );
  return { requestId: res.data.request_id, reservationStatus: res.data.reservation_status };
}

export async function cancelReservation(id: number) {
  const res = await request<Envelope<{ request_id: number; reservation_status: ReservationStatus }>>(
    `/reservations/${id}/cancel`,
    { method: 'POST' },
  );
  return { requestId: res.data.request_id, reservationStatus: res.data.reservation_status };
}
