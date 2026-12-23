import { request } from '../client';
import { mapBookedSlots, mapHall } from '../mappers';
import type { ApiAvailability, ApiHall, Envelope } from '@/types/api';
import type { BookedSlot, Hall } from '@/types/domain';

export async function listHalls(): Promise<Hall[]> {
  const res = await request<Envelope<ApiHall[]>>('/halls');
  return res.data.map(mapHall);
}

/** Booked slots (Approved/Confirmed) between two dates, YYYY-MM-DD. Free time is everything else. */
export async function getHallAvailability(hallId: number, from: string, to: string): Promise<BookedSlot[]> {
  const res = await request<Envelope<ApiAvailability>>(`/halls/${hallId}/availability`, { query: { from, to } });
  return mapBookedSlots(res.data);
}
