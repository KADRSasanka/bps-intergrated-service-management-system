import { request } from '../client';
import { clearToken, setToken } from '../token';
import { mapUser } from '../mappers';
import type { ApiLogin, ApiUser, Envelope } from '@/types/api';
import type { User } from '@/types/domain';

export async function login(username: string, password: string): Promise<User> {
  const res = await request<Envelope<ApiLogin>>('/auth/login', { method: 'POST', body: { username, password } });
  setToken(res.data.token);
  return mapUser(res.data.user);
}

export async function me(): Promise<User> {
  const res = await request<Envelope<ApiUser>>('/auth/me');
  return mapUser(res.data);
}

export async function logout(): Promise<void> {
  try {
    await request<void>('/auth/logout', { method: 'POST' });
  } finally {
    clearToken();
  }
}

export interface RegisterInput {
  username: string;
  password: string;
  fullName: string;
  nic: string;
  contactNo: string;
  address?: string;
}

export async function register(input: RegisterInput): Promise<void> {
  await request('/auth/register', { method: 'POST', body: input });
}
