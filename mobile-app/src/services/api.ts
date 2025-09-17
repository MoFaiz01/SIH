import axios, { AxiosResponse } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  User,
  LoginRequest,
  RegisterRequest,
  OTPRequest,
  OTPVerify,
  AuthToken,
  Report,
  CreateReportRequest,
  ApiResponse,
  ApiError,
} from '../types';

// API Configuration
const API_BASE_URL = 'http://'; // Your computer's network IP
const API_TIMEOUT = 10000;

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Token management
const TOKEN_KEY = 'auth_token';

export const setAuthToken = async (token: string) => {
  await AsyncStorage.setItem(TOKEN_KEY, token);
  apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
};

export const getAuthToken = async (): Promise<string | null> => {
  return await AsyncStorage.getItem(TOKEN_KEY);
};

export const removeAuthToken = async () => {
  await AsyncStorage.removeItem(TOKEN_KEY);
  delete apiClient.defaults.headers.common['Authorization'];
};

// Initialize token on app start
export const initializeAuth = async () => {
  const token = await getAuthToken();
  if (token) {
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }
};

// Request interceptor for handling auth
apiClient.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for handling errors
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      await removeAuthToken();
      // You might want to redirect to login screen here
    }
    return Promise.reject(error);
  }
);

// Helper function to handle API responses
const handleApiResponse = <T>(response: AxiosResponse<T>): ApiResponse<T> => {
  return {
    data: response.data,
  };
};

const handleApiError = (error: any): ApiResponse<never> => {
  const apiError: ApiError = {
    detail: error.response?.data?.detail || error.message || 'Unknown error occurred',
    status_code: error.response?.status || 500,
  };
  return {
    error: apiError,
  };
};

// Auth API
export const authApi = {
  register: async (data: RegisterRequest): Promise<ApiResponse<{ message: string; user_id: number }>> => {
    try {
      const response = await apiClient.post('/api/auth/register', data);
      return handleApiResponse(response);
    } catch (error) {
      return handleApiError(error);
    }
  },

  login: async (data: LoginRequest): Promise<ApiResponse<AuthToken | { message: string }>> => {
    try {
      const response = await apiClient.post('/api/auth/login', data);
      
      if (response.data.access_token) {
        await setAuthToken(response.data.access_token);
      }
      
      return handleApiResponse(response);
    } catch (error) {
      return handleApiError(error);
    }
  },

  sendOTP: async (data: OTPRequest): Promise<ApiResponse<{ message: string }>> => {
    try {
      const response = await apiClient.post('/api/auth/send-otp', data);
      return handleApiResponse(response);
    } catch (error) {
      return handleApiError(error);
    }
  },

  verifyOTP: async (data: OTPVerify): Promise<ApiResponse<AuthToken>> => {
    try {
      const response = await apiClient.post('/api/auth/verify-otp', data);
      
      if (response.data.access_token) {
        await setAuthToken(response.data.access_token);
      }
      
      return handleApiResponse(response);
    } catch (error) {
      return handleApiError(error);
    }
  },

  getCurrentUser: async (): Promise<ApiResponse<User>> => {
    try {
      const response = await apiClient.get('/api/auth/me');
      return handleApiResponse(response);
    } catch (error) {
      return handleApiError(error);
    }
  },

  logout: async (): Promise<void> => {
    try {
      await apiClient.post('/api/auth/logout');
    } catch (error) {
      // Ignore logout errors
    } finally {
      await removeAuthToken();
    }
  },
};

// Reports API
export const reportsApi = {
  createReport: async (data: CreateReportRequest, image?: any): Promise<ApiResponse<Report>> => {
    try {
      const formData = new FormData();
      
      // Add form fields
      Object.keys(data).forEach(key => {
        formData.append(key, (data as any)[key]);
      });
      
      // Add image if provided
      if (image) {
        formData.append('image', {
          uri: image.uri,
          type: image.type,
          name: image.fileName || 'image.jpg',
        } as any);
      }
      
      const response = await apiClient.post('/api/reports/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      return handleApiResponse(response);
    } catch (error) {
      return handleApiError(error);
    }
  },

  getReports: async (params?: {
    skip?: number;
    limit?: number;
    status_filter?: string;
    category?: string;
  }): Promise<ApiResponse<Report[]>> => {
    try {
      const response = await apiClient.get('/api/reports/', { params });
      return handleApiResponse(response);
    } catch (error) {
      return handleApiError(error);
    }
  },

  getReport: async (id: number): Promise<ApiResponse<Report>> => {
    try {
      const response = await apiClient.get(`/api/reports/${id}`);
      return handleApiResponse(response);
    } catch (error) {
      return handleApiError(error);
    }
  },
};

// Users API
export const usersApi = {
  updateProfile: async (data: Partial<User>): Promise<ApiResponse<User>> => {
    try {
      const response = await apiClient.patch('/api/users/me', data);
      return handleApiResponse(response);
    } catch (error) {
      return handleApiError(error);
    }
  },
};

export default apiClient;

