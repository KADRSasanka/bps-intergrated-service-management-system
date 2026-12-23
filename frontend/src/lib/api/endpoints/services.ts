import { request } from '../client';
import { mapService } from '../mappers';
import type { ApiService, Envelope } from '@/types/api';
import type { Service } from '@/types/domain';

export async function listServices(): Promise<Service[]> {
  const res = await request<Envelope<ApiService[]>>('/services');
  return res.data.map(mapService);
}
