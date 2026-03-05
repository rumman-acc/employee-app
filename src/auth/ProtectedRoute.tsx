/**
 *
 * Wraps routes that require authentication.
 * • While session is restoring (isInitializing) → shows a full-page spinner
 * • Not authenticated → redirects to /login, preserving the attempted URL
 * • Authenticated → renders children
 */

import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';

const FullPageSpinner = () => (
  <div style={{
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100vh',
    background: 'var(--bg-canvas, #0C0F17)',
  }}>
    <div style={{
      width: 36,
      height: 36,
      border: '2px solid rgba(59,130,246,0.2)',
      borderTopColor: '#3B82F6',
      borderRadius: '50%',
      animation: 'spin 0.75s linear infinite',
    }} />
    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
  </div>
);

const ProtectedRoute = () => {
  const { isAuthenticated, isInitializing } = useAuth();
  const location = useLocation();

  if (isInitializing) return <FullPageSpinner />;

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;