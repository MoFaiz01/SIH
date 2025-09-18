import { AxiosResponse } from "axios";
import { api } from "./auth";
import {
  Report,
  User,
  Department,
  DashboardStats,
  AnalyticsData,
  PaginatedResponse,
  ReportStatus,
} from "../types/api";

export const reportsService = {
  // Get all reports with pagination and filters
  getReports: async (params?: {
    page?: number;
    per_page?: number;
    status?: string;
    category?: string;
    search?: string;
  }): Promise<PaginatedResponse<Report>> => {
    try {
      const response: AxiosResponse<PaginatedResponse<Report>> = await api.get(
        "/admin/api/reports",
        {
          params,
        },
      );
      return response.data;
    } catch (error: any) {
      console.error("Get reports error:", error);
      throw new Error(
        error.response?.data?.detail || "Failed to fetch reports",
      );
    }
  },

  // Get single report by ID
  getReport: async (id: number): Promise<Report> => {
    try {
      const response: AxiosResponse<Report> = await api.get(
        `/admin/api/reports/${id}`,
      );
      return response.data;
    } catch (error: any) {
      console.error("Get report error:", error);
      throw new Error(error.response?.data?.detail || "Failed to fetch report");
    }
  },

  // Update report status
  updateReportStatus: async (
    id: number,
    data: {
      status: ReportStatus;
      admin_notes?: string;
      department_id?: number;
    },
  ): Promise<Report> => {
    try {
      const response: AxiosResponse<Report> = await api.patch(
        `/admin/api/reports/${id}`,
        data,
      );
      return response.data;
    } catch (error: any) {
      console.error("Update report error:", error);
      throw new Error(
        error.response?.data?.detail || "Failed to update report",
      );
    }
  },

  // Delete report
  deleteReport: async (id: number): Promise<void> => {
    try {
      await api.delete(`/admin/api/reports/${id}`);
    } catch (error: any) {
      console.error("Delete report error:", error);
      throw new Error(
        error.response?.data?.detail || "Failed to delete report",
      );
    }
  },
};

export const usersService = {
  // Get all users with pagination and filters
  getUsers: async (params?: {
    page?: number;
    per_page?: number;
    search?: string;
    role_filter?: string;
    status_filter?: string;
  }): Promise<PaginatedResponse<User>> => {
    try {
      const response: AxiosResponse<PaginatedResponse<User>> = await api.get(
        "/admin/api/users",
        {
          params,
        },
      );
      return response.data;
    } catch (error: any) {
      console.error("Get users error:", error);
      throw new Error(error.response?.data?.detail || "Failed to fetch users");
    }
  },

  // Get single user by ID
  getUser: async (id: number): Promise<User> => {
    try {
      const response: AxiosResponse<User> = await api.get(
        `/admin/api/users/${id}`,
      );
      return response.data;
    } catch (error: any) {
      console.error("Get user error:", error);
      throw new Error(error.response?.data?.detail || "Failed to fetch user");
    }
  },

  // Create new user
  createUser: async (userData: {
    full_name: string;
    email: string;
    phone?: string;
    password: string;
    role: string;
    is_verified?: boolean;
  }): Promise<User> => {
    try {
      const response: AxiosResponse<User> = await api.post(
        "/admin/api/users",
        userData,
      );
      return response.data;
    } catch (error: any) {
      console.error("Create user error:", error);
      throw new Error(error.response?.data?.detail || "Failed to create user");
    }
  },

  // Update user
  updateUser: async (
    id: number,
    userData: {
      full_name?: string;
      email?: string;
      phone?: string;
      role?: string;
      is_verified?: boolean;
      is_active?: boolean;
      password?: string;
    },
  ): Promise<User> => {
    try {
      const response: AxiosResponse<User> = await api.patch(
        `/admin/api/users/${id}`,
        userData,
      );
      return response.data;
    } catch (error: any) {
      console.error("Update user error:", error);
      throw new Error(error.response?.data?.detail || "Failed to update user");
    }
  },

  // Toggle user status
  toggleUserStatus: async (
    id: number,
  ): Promise<{ success: boolean; is_active: boolean }> => {
    try {
      const response: AxiosResponse<{ success: boolean; is_active: boolean }> =
        await api.post(`/admin/api/users/${id}/toggle-status`);
      return response.data;
    } catch (error: any) {
      console.error("Toggle user status error:", error);
      throw new Error(
        error.response?.data?.detail || "Failed to toggle user status",
      );
    }
  },
};

export const departmentsService = {
  // Get all departments
  getDepartments: async (): Promise<Department[]> => {
    try {
      const response: AxiosResponse<Department[]> = await api.get(
        "/admin/api/departments",
      );
      return response.data;
    } catch (error: any) {
      console.error("Get departments error:", error);
      throw new Error(
        error.response?.data?.detail || "Failed to fetch departments",
      );
    }
  },

  // Create new department
  createDepartment: async (departmentData: {
    name: string;
    description?: string;
    email?: string;
    phone?: string;
  }): Promise<Department> => {
    try {
      const response: AxiosResponse<Department> = await api.post(
        "/admin/api/departments",
        departmentData,
      );
      return response.data;
    } catch (error: any) {
      console.error("Create department error:", error);
      throw new Error(
        error.response?.data?.detail || "Failed to create department",
      );
    }
  },
};

export const dashboardService = {
  // Get dashboard statistics
  getStats: async (): Promise<DashboardStats> => {
    try {
      const response: AxiosResponse<DashboardStats> = await api.get(
        "/admin/api/dashboard/stats",
      );
      return response.data;
    } catch (error: any) {
      console.error("Get dashboard stats error:", error);
      throw new Error(
        error.response?.data?.detail || "Failed to fetch dashboard stats",
      );
    }
  },

  // Get analytics data
  getAnalytics: async (): Promise<AnalyticsData> => {
    try {
      const response: AxiosResponse<AnalyticsData> = await api.get(
        "/admin/api/analytics",
      );
      return response.data;
    } catch (error: any) {
      console.error("Get analytics error:", error);
      throw new Error(
        error.response?.data?.detail || "Failed to fetch analytics data",
      );
    }
  },
};

// Export all services
export default {
  reports: reportsService,
  users: usersService,
  departments: departmentsService,
  dashboard: dashboardService,
};
