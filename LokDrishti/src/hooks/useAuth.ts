import { useCallback, useEffect, useMemo, useState } from 'react';
import api from '../api/axios';

export interface AuthUser {
  id: number;
  email: string;
  full_name?: string;
  is_admin?: boolean;
  is_staff?: boolean;
  is_active?: boolean;
  is_verified?: boolean;
}

interface LoginResponse {
  access_token: string;
  token_type: string;
  user: AuthUser;
}

export function useAuth() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));
  const [user, setUser] = useState<AuthUser | null>(() => {
    const raw = localStorage.getItem('user');
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isAuthenticated = useMemo(() => Boolean(token), [token]);

  const login = useCallback(async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append('email', email);
      form.append('password', password);

      const { data } = await api.post<LoginResponse>('/api/auth/admin-login', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      localStorage.setItem('token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));

      setToken(data.access_token);
      setUser(data.user);

      return { ok: true } as const;
    } catch (e: any) {
      const message = e?.response?.data?.detail || 'Login failed';
      setError(message);
      return { ok: false, message } as const;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  }, []);

  // Optionally refresh user info on mount if token exists
  useEffect(() => {
    async function fetchMe() {
      if (!token) return;
      try {
        const { data } = await api.get<AuthUser>('/api/auth/me');
        setUser((prev) => ({ ...prev, ...data } as AuthUser));
        localStorage.setItem('user', JSON.stringify({ ...user, ...data }));
      } catch {
        // token invalid -> logout handled by interceptor
      }
    }
    fetchMe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { token, user, isAuthenticated, loading, error, login, logout };
}
