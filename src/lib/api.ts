import axios from 'axios';
import { store } from '../store';
import { setCredentials, logout } from '../store/authSlice';

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export type PaginatedResponse<T> = {
  data: T[];
  total: number;
};

let isRefreshing = false;
let refreshPromise: Promise<string | null> | null = null;

async function performRefresh(): Promise<string | null> {
  if (isRefreshing && refreshPromise) return refreshPromise;
  isRefreshing = true;
  refreshPromise = (async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      const user = localStorage.getItem('user');
      if (!refreshToken) return null;
      const { data } = await apiClient.post('/auth/refresh', { refreshToken });
      // Persist and update store
      localStorage.setItem('accessToken', data?.accessToken);
      store.dispatch(
        setCredentials({ accessToken: data?.accessToken, refreshToken, user: user ? JSON.parse(user) : null })
      );
      return data?.accessToken ?? null;
    } catch (e) {
      store.dispatch(logout());
      return null;
    } finally {
      isRefreshing = false;
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

apiClient.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error?.config;
    const status = error?.response?.status;
    const isAuthPath = typeof originalRequest?.url === 'string' &&
      (originalRequest.url.includes('/auth/login') || originalRequest.url.includes('/auth/refresh'));

    if (status === 401 && !isAuthPath && !originalRequest?._retry) {
      originalRequest._retry = true;
      const newAccessToken = await performRefresh();
      if (newAccessToken) {
        originalRequest.headers = originalRequest.headers ?? {};
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return apiClient(originalRequest);
      }
    }
    return Promise.reject(error);
  }
);

