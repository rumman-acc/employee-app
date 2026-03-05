/**
 * Timeline with AuthGate:
 *
 *   t=0ms  React renders <AuthGate> → shows spinner (nothing else mounts)
 *   t=5ms  AuthContext.restoreSession starts → POST /auth/refresh
 *   t=50ms refresh resolves → accessToken stored in memory
 *   t=55ms isInitializing = false → AuthGate renders children
 *   t=55ms <DashboardPage> mounts → useDashboardQuery() fires
 *          accessToken is valid → GET /employees/dashboard → 200 ✓
 */

import { useAuth } from './AuthContext';

const FullPageSpinner = () => (
  <div style={{
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100vh',
    background: 'var(--bg-canvas, #0C0F17)',
    flexDirection: 'column',
    gap: 16,
  }}>
    <div style={{
      width: 32,
      height: 32,
      border: '2px solid rgba(59,130,246,0.15)',
      borderTopColor: '#3B82F6',
      borderRadius: '50%',
      animation: 'spin 0.7s linear infinite',
    }} />
    <span style={{
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: 11,
      letterSpacing: '0.1em',
      color: '#4E566A',
    }}>
      RESTORING SESSION
    </span>
    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
  </div>
);

/**
 * Wrap your entire <App> or router with this.
 * Children only mount after AuthContext has finished its restore attempt.
 */
const AuthGate = ({ children }: { children: React.ReactNode }) => {
  const { isInitializing } = useAuth();
  if (isInitializing) return <FullPageSpinner />;
  return <>{children}</>;
};

export default AuthGate;