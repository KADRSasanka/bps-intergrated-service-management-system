// UI types (camelCase). Components use ONLY these, never the raw API shapes.

export type Role = 'Admin' | 'Subject Clerk' | 'Officer' | 'Customer';
export type RequestStatus = 'Pending' | 'InProgress' | 'Approved' | 'Rejected' | 'Completed' | 'Cancelled';
export type ReservationStatus = 'Pending' | 'Approved' | 'Confirmed' | 'Cancelled';
export type HallChargeBasis = 'PerHour' | 'PerDay' | 'PerEvent';

export interface User {
  userId: number;
  username: string;
  role: Role;
  designation: string | null;
  customerId: number | null;
}

export interface Service {
  serviceCode: string;
  serviceName: string;
  targetDays: number;
  fee: number;
}

export interface Hall {
  hallId: number;
  name: string;
  capacity: number;
  rentalCharge: number;
  chargeBasis: HallChargeBasis;
  description: string;
  photos: string[];
}

export interface BookedSlot {
  start: string; // 2026-12-20T09:00:00 (Sri Lanka local time, no offset)
  end: string;
}

export interface Reservation {
  reservationId: number;
  bookingDate: string;
  hallId: number;
  hallName: string;
  customerId: number;
  customerName: string;
  contactNo: string;
  purpose: string;
  expectedCrowd: number;
  startDatetime: string;
  endDatetime: string;
  status: ReservationStatus;
}

export interface CreateReservationInput {
  customerId?: number; // clerks only; customers get it from the token
  hallId: number;
  purpose: string;
  expectedCrowd: number;
  startDatetime: string;
  endDatetime: string;
  specialRequirements?: string;
}

export interface PageMeta {
  page: number;
  perPage: number;
  total: number;
}

export interface Paged<T> {
  items: T[];
  meta: PageMeta;
}
