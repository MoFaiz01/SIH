export interface User {
  id: number;
  email: string;
  full_name: string;
  phone?: string;
  is_active: boolean;
  is_admin: boolean;
  is_verified: boolean;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  created_at: string;
  last_login?: string;
}

export interface LoginRequest {
  email: string;
  password?: string;
}

export interface RegisterRequest {
  email: string;
  full_name: string;
  password?: string;
}

export interface OTPRequest {
  email: string;
  purpose: 'registration' | 'login' | 'password_reset';
}

export interface OTPVerify {
  email: string;
  otp_code: string;
  purpose: 'registration' | 'login' | 'password_reset';
}

export interface AuthToken {
  access_token: string;
  token_type: string;
}

export type ReportStatus = 'submitted' | 'acknowledged' | 'in_progress' | 'resolved' | 'rejected';
export type ReportPriority = 'low' | 'medium' | 'high' | 'critical';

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
  image_path?: string;
  status: ReportStatus;
  priority: ReportPriority;
  admin_notes?: string;
  resolution_notes?: string;
  estimated_completion?: string;
  created_at: string;
  updated_at?: string;
  acknowledged_at?: string;
  resolved_at?: string;
}

export interface CreateReportRequest {
  title: string;
  description: string;
  category: string;
  latitude: number;
  longitude: number;
  address?: string;
  landmark?: string;
}

export interface Location {
  latitude: number;
  longitude: number;
}

export interface ApiError {
  detail: string;
  status_code: number;
}

export interface ApiResponse<T> {
  data?: T;
  error?: ApiError;
}
