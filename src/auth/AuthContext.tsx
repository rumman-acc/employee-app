import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { authApi, type UserProfile } from '../api/authApi';
import { tokenStore } from './Tokenstore';

interface AuthState {
  isAuthenticated: boolean;
  isInitializing: boolean;
  user: UserProfile | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const logoutInProgress = useRef(false);

  const fetchAndSetProfile = useCallback(async () => {
    const profile = await authApi.getMyProfile();
    setUser(profile);
    setIsAuthenticated(true);
  }, []);

  const clearSession = useCallback(() => {
    tokenStore.clearAll();
    setUser(null);
    setIsAuthenticated(false);
  }, []);

  // ── Restore session on page load ─────────────────────────────────────────
  // Explicit two-step: refresh first (needs userId + refreshToken),
  // then fetch profile once accessToken is in memory.
  useEffect(() => {
    const restoreSession = async () => {
      const refreshToken = tokenStore.getRefresh();
      const userId       = tokenStore.getUserId();

      if (!refreshToken || !userId) {
        setIsInitializing(false);
        return;
      }

      try {
        // Step 1: get a fresh accessToken — pass userId as the API requires
        const tokens = await authApi.refreshTokens({ userId, refreshToken });
        tokenStore.setAccess(tokens.accessToken);
        if (tokens.refreshToken) tokenStore.setRefresh(tokens.refreshToken);

        // Step 2: fetch profile now that accessToken is in memory
        await fetchAndSetProfile();
      } catch {
        clearSession();
      } finally {
        setIsInitializing(false);
      }
    };

    restoreSession();
  }, [fetchAndSetProfile, clearSession]);

  // ── Listen for forced logout from interceptors ───────────────────────────
  useEffect(() => {
    const handleForcedLogout = () => {
      if (!logoutInProgress.current) clearSession();
    };
    window.addEventListener('auth:logout', handleForcedLogout);
    return () => window.removeEventListener('auth:logout', handleForcedLogout);
  }, [clearSession]);

  // ── Login: store userId alongside tokens ─────────────────────────────────
  const login = useCallback(async (email: string, password: string) => {
    const tokens = await authApi.login({ email, password });
    tokenStore.setAccess(tokens.accessToken);
    tokenStore.setRefresh(tokens.refreshToken);

    // Fetch profile first so we have the userId to store
    const profile = await authApi.getMyProfile();
    tokenStore.setUserId(profile.id);   // ← persist for refresh calls
    setUser(profile);
    setIsAuthenticated(true);
  }, []);

  // ── Logout: send userId + refreshToken to API ────────────────────────────
  const logout = useCallback(async () => {
    logoutInProgress.current = true;
    try {
      const refreshToken = tokenStore.getRefresh();
      const userId       = tokenStore.getUserId();
      if (refreshToken && userId) {
        await authApi.logout({ userId, refreshToken });
      }
    } catch {
      // Best-effort — always clear local state
    } finally {
      clearSession();
      logoutInProgress.current = false;
    }
  }, [clearSession]);

  const refreshUser = useCallback(async () => {
    await fetchAndSetProfile();
  }, [fetchAndSetProfile]);

  return (
    <AuthContext.Provider value={{ isAuthenticated, isInitializing, user, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthState => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
};