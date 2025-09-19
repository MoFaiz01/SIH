import api from './axios';

export interface DepartmentItem {
  id: number;
  name: string;
}

export async function fetchDepartments() {
  const { data } = await api.get<DepartmentItem[]>(`/admin/api/departments`);
  return data;
}
