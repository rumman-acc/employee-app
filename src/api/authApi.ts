/**
 * api/authApi.ts
 * Raw API calls for auth endpoints.
 * No token logic here — that lives in axiosInstance + AuthContext.
 */

import { axiosInstance } from './axiosInstance';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface RefreshPayload {
  userId: string;
  refreshToken: string;
}

export interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  employeeCode: string;
  department: string;
  profileImage: string | null;
  role?: string;
}

export const authApi = {
  login: (payload: LoginPayload) =>
    axiosInstance.post<AuthTokens>('/auth/login', payload).then((r) => r.data),

  /**
   * Called DIRECTLY by AuthContext.restoreSession on page load.
   * Requires both userId and refreshToken as the API demands.
   */
  refreshTokens: (payload: RefreshPayload) =>
    axiosInstance
      .post<AuthTokens>('/auth/refresh', payload)
      .then((r) => r.data),

  logout: (payload: RefreshPayload) =>
    axiosInstance.post('/auth/logout', payload).then((r) => r.data),

  getMyProfile: () =>
    axiosInstance.get<UserProfile>('/users/me').then((r) => r.data),
};