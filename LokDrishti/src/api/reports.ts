import api from './axios';

export interface ReportItem {
  id: number;
  title: string;
  category: string;
  status: string;
  priority: string;
  created_at: string;
  department_id?: number | null;
  admin_notes?: string | null;
  resolution_notes?: string | null;
}

export async function fetchRecentReports(limit = 10) {
  const { data } = await api.get<ReportItem[]>(`/api/reports/all`, { params: { limit, skip: 0 } });
  return data;
}

export async function fetchReports(params: {
  skip?: number;
  limit?: number;
  status_filter?: 'submitted' | 'acknowledged' | 'in_progress' | 'resolved' | 'rejected';
  category?: string;
  department_id?: number;
}) {
  const { data } = await api.get<ReportItem[]>(`/api/reports/all`, { params });
  return data;
}

export async function updateReport(reportId: number, payload: Partial<{
  status: 'submitted' | 'acknowledged' | 'in_progress' | 'resolved' | 'rejected';
  priority: 'low' | 'medium' | 'high' | 'critical';
  admin_notes: string;
}>) {
  const { data } = await api.patch<ReportItem>(`/api/reports/${reportId}`, payload);
  return data;
}
