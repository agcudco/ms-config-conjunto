import axios from 'axios';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import type { RoleNavigation } from './role-navigation';

export const sessionCookie = 'isoj_session';

export const authApi = axios.create({
  baseURL: process.env.USERS_API_URL ?? 'http://127.0.0.1:3001/api/v1',
  timeout: 5000,
  maxRedirects: 0,
});

export function bearer(token: string) {
  return { headers: { Authorization: `Bearer ${token}` } };
}

interface Profile {
  username: string;
  email: string;
  roles: string[];
  nombres?: string;
  ultimoAcceso?: string | null;
}

export async function getWithSession<T>(path: string) {
  const token = (await cookies()).get(sessionCookie)?.value;
  if (!token) redirect('/');

  try {
    const { data } = await authApi.get<T>(path, bearer(token));
    return data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) redirect('/');
    throw error;
  }
}

export function requireProfile() {
  return getWithSession<Profile>('/auth/me');
}

export function requireRoleNavigation() {
  return getWithSession<RoleNavigation[]>('/menus/mis-roles');
}
