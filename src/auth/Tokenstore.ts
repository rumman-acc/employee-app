/**
 * auth/tokenStore.ts
 *
 * TOKEN SECURITY STRATEGY
 * ───────────────────────
 * • accessToken  → in-memory only (module-level variable)
 *     - Never written to localStorage / sessionStorage / cookie
 *     - Invisible to XSS attacks
 *     - Lost on page refresh → silently restored via refreshToken
 *
 * • refreshToken → sessionStorage
 *     - Not accessible cross-origin
 *     - Cleared when the browser tab closes
 *     - Best option when the API does not support httpOnly cookies
 *
 * • userId → sessionStorage
 *     - Not sensitive on its own (server-issued UUID, not a secret)
 *     - Required by POST /auth/refresh: { userId, refreshToken }
 *     - Stored alongside refreshToken so restore-session always has it
 *
 * If your backend ever supports Set-Cookie: httpOnly, move refreshToken
 * to a cookie and remove the sessionStorage calls here.
 */

const REFRESH_KEY = '__hr_rt__';
const USER_ID_KEY  = '__hr_uid__';

let _accessToken: string | null = null;

export const tokenStore = {
  // ── Access token (memory only) ──────────────────────────────────────────
  getAccess(): string | null {
    return _accessToken;
  },
  setAccess(token: string): void {
    _accessToken = token;
  },
  clearAccess(): void {
    _accessToken = null;
  },

  // ── Refresh token (sessionStorage) ──────────────────────────────────────
  getRefresh(): string | null {
    try {
      return sessionStorage.getItem(REFRESH_KEY);
    } catch {
      return null;
    }
  },
  setRefresh(token: string): void {
    try {
      sessionStorage.setItem(REFRESH_KEY, token);
    } catch {
      console.warn('[tokenStore] sessionStorage unavailable');
    }
  },
  clearRefresh(): void {
    try { sessionStorage.removeItem(REFRESH_KEY); } catch { /* noop */ }
  },

  // ── User ID (sessionStorage) ─────────────────────────────────────────────
  getUserId(): string | null {
    try {
      return sessionStorage.getItem(USER_ID_KEY);
    } catch {
      return null;
    }
  },
  setUserId(id: string): void {
    try {
      sessionStorage.setItem(USER_ID_KEY, id);
    } catch {
      console.warn('[tokenStore] sessionStorage unavailable');
    }
  },
  clearUserId(): void {
    try { sessionStorage.removeItem(USER_ID_KEY); } catch { /* noop */ }
  },

  // ── Convenience ──────────────────────────────────────────────────────────
  hasSession(): boolean {
    return !!this.getRefresh() && !!this.getUserId();
  },
  clearAll(): void {
    this.clearAccess();
    this.clearRefresh();
    this.clearUserId();
  },
};