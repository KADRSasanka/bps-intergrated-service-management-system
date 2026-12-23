// Fake data that follows docs/api-contract.md. When the real API is ready,
// set NEXT_PUBLIC_USE_MOCKS=false; nothing else changes.
import type { ApiHall, ApiService, ApiUser } from '@/types/api';

export const MOCK_PASSWORD = 'Password@123';

export const mockUsers: Record<string, ApiUser> = {
  admin1: { user_id: 1, username: 'admin1', role: 'Admin', designation: 'System Administrator', customer_id: null },
  clerk1: { user_id: 2, username: 'clerk1', role: 'Subject Clerk', designation: 'Subject Clerk', customer_id: null },
  officer_ri: { user_id: 3, username: 'officer_ri', role: 'Officer', designation: 'Revenue Inspector', customer_id: null },
  customer1: { user_id: 7, username: 'customer1', role: 'Customer', designation: null, customer_id: 1 },
};

export const mockServices: ApiService[] = [
  { service_code: 'BPS/1', service_name: 'Business and Trade Licence', target_days: 14, fee: 500 },
  { service_code: 'BPS/2', service_name: 'Certificates', target_days: 7, fee: 100 },
  { service_code: 'BPS/3', service_name: 'Building Plan Approval', target_days: 21, fee: 2000 },
  { service_code: 'BPS/4', service_name: 'Standard Plan Approval', target_days: 21, fee: 1000 },
  { service_code: 'BPS/5', service_name: 'Hall Reservation', target_days: 3, fee: 0 },
  { service_code: 'BPS/6', service_name: 'Environmental Complaint', target_days: 7, fee: 0 },
  { service_code: 'BPS/7', service_name: 'Street Light Request', target_days: 7, fee: 0 },
  { service_code: 'BPS/8', service_name: 'Item and Machinery Rental', target_days: 2, fee: 0 },
];

export const mockHalls: ApiHall[] = [
  { hall_id: 1, name: 'Main Hall', capacity: 300, rental_charge: 15000, charge_basis: 'PerEvent', description: 'Placeholder', photos: [] },
  { hall_id: 2, name: 'Mini Hall', capacity: 100, rental_charge: 6000, charge_basis: 'PerEvent', description: 'Placeholder', photos: [] },
  { hall_id: 3, name: 'Sports Ground', capacity: 1500, rental_charge: 25000, charge_basis: 'PerDay', description: 'Placeholder', photos: [] },
];

// Already booked (Approved/Confirmed), so the overlap error can be tested
export const mockBooked: Record<number, { start_datetime: string; end_datetime: string }[]> = {
  1: [{ start_datetime: '2026-12-20T09:00:00', end_datetime: '2026-12-20T13:00:00' }],
  2: [],
  3: [],
};
