/**
 * App.tsx
 *
 * Render order (critical for auth correctness):
 *
 *  <AuthProvider>          — provides useAuth(), starts restoreSession on mount
 *    <AuthGate>            — blocks ALL children until isInitializing = false
 *      <Router>            — only renders after session is known
 *        /login            — public, no layout
 *        <ProtectedRoute>  — redirects to /login if !isAuthenticated
 *          <AppLayout>     — sidebar, header
 *            <Page />      — RTK Query hooks fire HERE, token is ready ✓
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import { AuthProvider } from './auth/AuthContext';
import AuthGate from './auth/AuthGate';
import ProtectedRoute from './auth/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import AppLayout from './Layout/AppLayout';

// Lazy-load heavy pages
const DashboardPage     = lazy(() => import('./pages/DashboardPage'));
const EmployeeListPage  = lazy(() => import('./pages/EmployeeListPage'));
const EmployeeDetailPage = lazy(() => import('./pages/EmployeeDetailPage'));

const PageFallback = () => (
  <div style={{
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    height: 'calc(100vh - 60px)', background: 'var(--bg-canvas)',
  }}>
    <div style={{
      width: 28, height: 28,
      border: '2px solid rgba(59,130,246,0.2)',
      borderTopColor: '#3B82F6',
      borderRadius: '50%',
      animation: 'spin 0.65s linear infinite',
    }} />
    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
  </div>
);

const App = () => (
  <BrowserRouter>
    <AuthProvider>
      {/*
        AuthGate MUST be inside AuthProvider (needs useAuth)
        but OUTSIDE the Routes (must block everything including router).
      */}
      <AuthGate>
        <Routes>
          {/* ── Public ── */}
          <Route path="/login" element={<LoginPage />} />

          {/* ── Protected ── */}
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={
              <AppLayout>
                <Suspense fallback={<PageFallback />}><DashboardPage /></Suspense>
              </AppLayout>
            } />
            <Route path="/employees" element={
              <AppLayout>
                <Suspense fallback={<PageFallback />}><EmployeeListPage /></Suspense>
              </AppLayout>
            } />
            <Route path="/employees/:id" element={
              <AppLayout>
                <Suspense fallback={<PageFallback />}><EmployeeDetailPage /></Suspense>
              </AppLayout>
            } />
          </Route>

          {/* ── Fallback ── */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthGate>
    </AuthProvider>
  </BrowserRouter>
);

export default App;