import api from './axios';

export interface DashboardSummary {
  total_reports: number;
  pending_reports: number;
  resolved_reports: number;
  in_progress_reports: number;
}

export interface CategoryDatum { category: string; count: number }
export interface StatusDatum { status: string; count: number }
export interface TimelineDatum { date: string; count: number }

export interface DashboardData {
  summary: DashboardSummary;
  categories: { data: CategoryDatum[]; total: number };
  status: { data: StatusDatum[]; total: number };
  timeline: { data: TimelineDatum[] };
}

export async function fetchDashboard(days = 30) {
  const { data } = await api.get<DashboardData>(`/api/analytics/dashboard`, { params: { days } });
  return data;
}

export async function fetchReportsByCategory(days = 30) {
  const { data } = await api.get<{ data: CategoryDatum[]; total: number }>(`/api/analytics/reports/by-category`, { params: { days } });
  return data;
}

export async function fetchReportsByStatus(days = 30) {
  const { data } = await api.get<{ data: StatusDatum[]; total: number }>(`/api/analytics/reports/by-status`, { params: { days } });
  return data;
}

export async function fetchReportsTimeline(days = 30) {
  const { data } = await api.get<{ data: TimelineDatum[] }>(`/api/analytics/reports/timeline`, { params: { days } });
  return data;
}

export interface DepartmentPerformanceItem {
  department: string;
  total_reports: number;
  resolved_count: number;
  resolution_rate: number;
  avg_resolution_hours: number;
}

export async function fetchDepartmentPerformance() {
  const { data } = await api.get<{ departments: DepartmentPerformanceItem[] }>(`/api/analytics/performance/departments`);
  return data.departments;
}

export interface HeatmapPoint {
  lat: number;
  lng: number;
  category: string;
  status: string;
  date: string;
}

export async function fetchHeatmap(days = 30) {
  const { data } = await api.get<{ heatmap_data: HeatmapPoint[]; total_points: number }>(`/api/analytics/geographic/heatmap`, {
    params: { days },
  });
  return data.heatmap_data;
}
