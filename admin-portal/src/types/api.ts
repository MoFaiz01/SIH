export interface User {
  id: number;
  email: string;
  full_name: string;
  phone?: string;
  is_active: boolean;
  is_admin: boolean;
  is_staff: boolean;
  is_verified: boolean;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  created_at: string;
  updated_at?: string;
  last_login?: string;
}

export interface Report {
  id: number;
  user_id: number;
  department_id?: number;
  title: string;
  description: string;
  category: string;
  latitude: number;
  longitude: number;
  address?: string;
  landmark?: string;
  city?: string;
  district?: string;
  pincode?: string;
  image_path?: string;
  images?: string[];
  status: ReportStatus;
  priority: ReportPriority;
  admin_notes?: string;
  resolution_notes?: string;
  estimated_completion?: string;
  assigned_to?: number;
  view_count: number;
  upvotes: number;
  downvotes: number;
  is_verified: boolean;
  is_spam: boolean;
  created_at: string;
  updated_at?: string;
  acknowledged_at?: string;
  resolved_at?: string;
  user?: User;
  department?: Department;
  assigned_user?: User;
}

export interface Department {
  id: number;
  name: string;
  description?: string;
  email?: string;
  phone?: string;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
}

export enum ReportStatus {
  SUBMITTED = "submitted",
  ACKNOWLEDGED = "acknowledged",
  IN_PROGRESS = "in_progress",
  RESOLVED = "resolved",
  REJECTED = "rejected",
}

export enum ReportPriority {
  LOW = "low",
  MEDIUM = "medium",
  HIGH = "high",
  CRITICAL = "critical",
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface ApiResponse<T> {
  data?: T;
  message?: string;
  error?: string;
  status_code?: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  per_page: number;
  pages: number;
}

export interface DashboardStats {
  total_reports: number;
  pending_reports: number;
  in_progress_reports: number;
  resolved_reports: number;
  total_users: number;
  active_users: number;
  admin_users: number;
}

export interface AnalyticsData {
  status_distribution: Array<{ status: string; count: number }>;
  category_distribution: Array<{ category: string; count: number }>;
  department_distribution: Array<{ department: string; count: number }>;
  monthly_trends: Array<{ month: string; count: number }>;
}
