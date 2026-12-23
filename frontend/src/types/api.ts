// Raw API shapes (snake_case) exactly as in docs/api-contract.md.
// Only the mappers and endpoint files import this file.

import type { HallChargeBasis, ReservationStatus, RequestStatus, Role } from './domain';

export interface Envelope<T> {
  data: T;
  meta?: { page: number; per_page: number; total: number };
}

export interface ApiErrorBody {
  message?: string;
  code?: string;
  errors?: Record<string, string[]>;
}

export interface ApiUser {
  user_id: number;
  username: string;
  role: Role;
  designation: string | null;
  customer_id: number | null;
}

export interface ApiLogin {
  token: string;
  user: ApiUser;
}

export interface ApiService {
  service_code: string;
  service_name: string;
  target_days: number;
  fee: number;
}

export interface ApiHall {
  hall_id: number;
  name: string;
  capacity: number;
  rental_charge: number;
  charge_basis: HallChargeBasis;
  description: string | null;
  photos: string[];
}

export interface ApiAvailability {
  hall_id: number;
  booked: { start_datetime: string; end_datetime: string }[];
}

export interface ApiReservationRow {
  reservation_id: number;
  booking_date: string;
  hall_id: number;
  hall_name: string;
  customer_id: number;
  customer_name: string;
  contact_no: string;
  purpose: string;
  expected_crowd: number;
  start_datetime: string;
  end_datetime: string;
  status: ReservationStatus;
}

export interface ApiCreated {
  request_id: number;
  status: RequestStatus;
  reservation_status: ReservationStatus;
}
