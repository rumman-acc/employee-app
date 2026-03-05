/**
 * api/axiosInstance.ts
 *
 * Axios instance with two interceptors:
 *
 * REQUEST  — Attaches `Authorization: Bearer <accessToken>` to every request.
 *
 * RESPONSE — On 401, transparently:
 *   1. Calls the refresh endpoint using the stored refreshToken.
 *   2. Saves the new accessToken in memory.
 *   3. Replays the original failed request with the new token.
 *   4. If refresh also fails → clears all tokens → triggers a full logout
 *      by dispatching a custom DOM event (avoids circular imports with AuthContext).
 */

import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { tokenStore } from '../auth/Tokenstore';
import { env } from '../config/env';


const BASE_URL = `${env.API_BASE_URL}/${env.API_PATH}`;

export const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 15_000,
  headers: { 'Content-Type': 'application/json' },
});

// ── REQUEST: attach access token ─────────────────────────────────────────────
axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = tokenStore.getAccess();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// ── RESPONSE: silent refresh on 401 ─────────────────────────────────────────
let isRefreshing = false;
let pendingQueue: Array<{
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
}> = [];

const flushQueue = (token: string | null, error: unknown = null) => {
  pendingQueue.forEach(({ resolve, reject }) =>
    token ? resolve(token) : reject(error),
  );
  pendingQueue = [];
};

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    // Only intercept 401 once per request (avoid infinite loops)
    if (error.response?.status !== 401 || original._retry) {
      return Promise.reject(error);
    }

    // Skip refresh loop for the refresh endpoint itself
    if (original.url?.includes('/auth/refresh')) {
      tokenStore.clearAll();
      window.dispatchEvent(new Event('auth:logout'));
      return Promise.reject(error);
    }

    original._retry = true;

    if (isRefreshing) {
      // Queue concurrent requests until refresh resolves
      return new Promise((resolve, reject) => {
        pendingQueue.push({
          resolve: (token) => {
            original.headers.Authorization = `Bearer ${token}`;
            resolve(axiosInstance(original));
          },
          reject,
        });
      });
    }

    isRefreshing = true;

    try {
      const refreshToken = tokenStore.getRefresh();
      const userId = tokenStore.getUserId();
      if (!refreshToken || !userId) throw new Error('No refresh credentials');

      const { data } = await axiosInstance.post<{
        accessToken: string;
        refreshToken?: string;
      }>('/auth/refresh', { userId, refreshToken });

      tokenStore.setAccess(data.accessToken);
      if (data.refreshToken) tokenStore.setRefresh(data.refreshToken); // token rotation

      flushQueue(data.accessToken);
      original.headers.Authorization = `Bearer ${data.accessToken}`;
      return axiosInstance(original);
    } catch (refreshError) {
      flushQueue(null, refreshError);
      tokenStore.clearAll();
      window.dispatchEvent(new Event('auth:logout'));
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  },
);