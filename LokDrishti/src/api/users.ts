import api from './axios';

export interface UserItem {
  id: number;
  email: string;
  full_name?: string;
  is_admin: boolean;
  is_staff?: boolean;
  is_active: boolean;
  is_verified?: boolean;
  created_at?: string;
}

export async function fetchUsers(skip = 0, limit = 50) {
  const { data } = await api.get<UserItem[]>(`/api/users`, { params: { skip, limit } });
  return data;
}

export async function setUserAdmin(userId: number, is_admin: boolean) {
  const { data } = await api.patch<UserItem>(`/api/users/${userId}/admin`, null, { params: { is_admin } });
  return data;
}

export async function setUserActive(userId: number, is_active: boolean) {
  const { data } = await api.patch<UserItem>(`/api/users/${userId}/status`, null, { params: { is_active } });
  return data;
}
