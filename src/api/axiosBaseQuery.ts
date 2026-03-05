/**
 * api/baseQuery.ts
 *
 * Custom RTK Query baseQuery with silent token refresh.
 * On 401: reads { userId, refreshToken } from tokenStore,
 * calls POST /auth/refresh, retries the original request.
 */

import {
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import { tokenStore } from '../auth/Tokenstore';
import { env } from '../config/env';

const BASE_URL = `${env.API_BASE_URL}/${env.API_PATH}`;

const rawBaseQuery = fetchBaseQuery({
  baseUrl: BASE_URL,
  prepareHeaders: (headers) => {
    const token = tokenStore.getAccess();
    if (token) headers.set('Authorization', `Bearer ${token}`);
    return headers;
  },
});

// Mutex — only one refresh fires even if multiple requests 401 simultaneously
let refreshPromise: Promise<string | null> | null = null;

const doRefresh = async (): Promise<string | null> => {
  const refreshToken = tokenStore.getRefresh();
  const userId       = tokenStore.getUserId();

  // Both are required — if either is missing the session is unrecoverable
  if (!refreshToken || !userId) return null;

  try {
    const res = await fetch(`${BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, refreshToken }),   // ← API requirement
    });

    if (!res.ok) return null;

    const data = await res.json();
    tokenStore.setAccess(data.accessToken);
    if (data.refreshToken) tokenStore.setRefresh(data.refreshToken);
    return data.accessToken as string;
  } catch {
    return null;
  }
};

export const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await rawBaseQuery(args, api, extraOptions);

  if (result.error?.status !== 401) return result;

  // Reuse in-flight refresh if one is already running
  if (!refreshPromise) {
    refreshPromise = doRefresh().finally(() => { refreshPromise = null; });
  }

  const newToken = await refreshPromise;

  if (!newToken) {
    tokenStore.clearAll();
    window.dispatchEvent(new Event('auth:logout'));
    return result;
  }

  // Retry with the new token now in tokenStore (prepareHeaders will pick it up)
  result = await rawBaseQuery(args, api, extraOptions);
  return result;
};