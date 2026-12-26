import axios from 'axios';
import { useAuthStore } from '@/store/auth.store';

// Empty means same origin (the Vite dev proxy or a reverse proxy)
export const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
});

// Attach access token to every request
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Shared by concurrent 401s: the server rotates refresh tokens, so only one call may run
let refreshing: Promise<string> | null = null;

const refreshAccessToken = async () => {
  const { refreshToken, setTokens } = useAuthStore.getState();
  const { data } = await axios.post(`${API_URL}/api/auth/refresh`, { refreshToken }, { withCredentials: true });
  setTokens(data.accessToken, data.refreshToken);
  return data.accessToken as string;
};

// Auto-refresh on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    // A 401 from these means bad credentials, which the form should show
    const isCredentialCall = /\/auth\/(login|register)/.test(original?.url ?? '');

    if (error.response?.status !== 401 || original._retry || isCredentialCall) {
      return Promise.reject(error);
    }
    original._retry = true;

    try {
      refreshing ??= refreshAccessToken().finally(() => { refreshing = null; });
      original.headers.Authorization = `Bearer ${await refreshing}`;
    } catch (refreshError) {
      // Sign out only if the server rejected the token, not on a network blip
      const status = axios.isAxiosError(refreshError) ? refreshError.response?.status : undefined;
      if (status === 401 || status === 403) {
        useAuthStore.getState().logout();
        window.location.href = '/login';
      }
      return Promise.reject(error);
    }
    return api(original);
  }
);

export default api;
