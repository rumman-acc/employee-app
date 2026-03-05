/**
 * components/AppLayout.tsx
 *
 * Sidebar additions:
 * • Bottom section: profile avatar (opens slide-up panel) + logout icon
 * • Profile panel: shows name, email, role, employee code
 * • Logout: calls useAuth().logout() with a loading state
 */

import { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { HiOutlineViewGrid, HiOutlineUsers } from 'react-icons/hi';
import { useAuth } from '../auth/AuthContext';
import '../css/AppLayout.css';

// ── Helpers ───────────────────────────────────────────────────────────────────
const getInitials = (first = '', last = '') =>
  `${first.charAt(0)}${last.charAt(0)}`.toUpperCase() || 'HR';

const PAGE_META: Record<string, { label: string; sub?: string }> = {
  '/':          { label: 'Dashboard',  sub: 'Overview' },
  '/employees': { label: 'Employees',  sub: 'Directory' },
};

// ── Component ─────────────────────────────────────────────────────────────────
const AppLayout = ({ children }: { children: React.ReactNode }) => {
  const { user, logout } = useAuth();
  const location  = useLocation();
  const navigate  = useNavigate();
  const [hovered, setHovered]           = useState(false);
  const [profileOpen, setProfileOpen]   = useState(false);
  const [loggingOut, setLoggingOut]     = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  const meta     = PAGE_META[location.pathname] ?? { label: 'HR System' };
  const initials = getInitials(user?.firstName, user?.lastName);

  // Close profile panel on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    if (profileOpen) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [profileOpen]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      navigate('/login', { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };

  const menuItems = [
    { name: 'Dashboard', icon: <HiOutlineViewGrid size={20} />, path: '/' },
    { name: 'Employees', icon: <HiOutlineUsers size={20} />,    path: '/employees' },
  ];

  return (
    <div className="app-layout">

      {/* ── Icon rail ── */}
      <div
        className="sidebar-base"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div className="sidebar-logo">HR</div>
        <nav className="sidebar-menu">
          {menuItems.map((item) => (
            <div key={item.name} className="menu-item-wrapper">
              <Link
                to={item.path}
                className={`menu-icon ${location.pathname === item.path ? 'active' : ''}`}
                title={item.name}
              >
                {item.icon}
              </Link>
            </div>
          ))}
        </nav>

        {/* Bottom actions */}
        <div className="sidebar-bottom">
          <button
            className="sidebar-icon-btn"
            title={`${user?.firstName} ${user?.lastName}`}
            onClick={() => setProfileOpen((p) => !p)}
          >
            <div className="sidebar-avatar">{initials}</div>
          </button>
          <button
            className="sidebar-icon-btn logout-btn"
            title="Sign out"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            {loggingOut ? (
              <div className="sidebar-spinner" />
            ) : (
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M6.5 9H15M12 6L15 9L12 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M10 3H4C3.45 3 3 3.45 3 4V14C3 14.55 3.45 15 4 15H10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* ── Hover expand overlay ── */}
      <div
        className={`sidebar-hover ${hovered ? 'expanded' : ''}`}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div className="hover-logo">
          <span style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 13,
            fontWeight: 500,
            letterSpacing: '0.12em',
            color: 'var(--accent)',
            whiteSpace: 'nowrap',
            opacity: hovered ? 1 : 0,
            transform: hovered ? 'translateX(0)' : 'translateX(-8px)',
            transition: 'opacity 200ms ease 60ms, transform 200ms ease 60ms',
          }}>
            HR SYSTEM
          </span>
        </div>

        <nav className="hover-menu">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`hover-menu-item ${isActive ? 'active' : ''}`}
              >
                <div className="icon-wrapper">{item.icon}</div>
                <span className={`menu-text ${hovered ? 'visible' : ''}`}>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom in expanded sidebar */}
        <div className="hover-bottom">
          <button className="hover-profile-btn" onClick={() => setProfileOpen((p) => !p)}>
            <div className="hover-avatar">{initials}</div>
            <div className={`hover-user-info ${hovered ? 'visible' : ''}`}>
              <span className="hover-user-name">{user?.firstName} {user?.lastName}</span>
              <span className="hover-user-role">{user?.role ?? user?.department ?? 'HR Staff'}</span>
            </div>
          </button>
          <button
            className={`hover-logout-btn ${hovered ? 'visible' : ''}`}
            onClick={handleLogout}
            disabled={loggingOut}
            title="Sign out"
          >
            {loggingOut ? (
              <div className="sidebar-spinner" />
            ) : (
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M6 8H13M10.5 5.5L13 8L10.5 10.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M9 3H3.5C3.22 3 3 3.22 3 3.5V12.5C3 12.78 3.22 13 3.5 13H9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* ── Profile Slide-up Panel ── */}
      {profileOpen && (
        <div className="profile-panel" ref={profileRef}>
          <div className="pp-header">
            <div className="pp-avatar">{initials}</div>
            <div className="pp-identity">
              <p className="pp-name">{user?.firstName} {user?.lastName}</p>
              <p className="pp-email">{user?.email}</p>
            </div>
          </div>
          <div className="pp-divider" />
          <div className="pp-row">
            <span className="pp-row-label">Code</span>
            <span className="pp-row-val mono">{user?.employeeCode ?? '—'}</span>
          </div>
          <div className="pp-row">
            <span className="pp-row-label">Department</span>
            <span className="pp-row-val">{user?.department ?? '—'}</span>
          </div>
          <div className="pp-row">
            <span className="pp-row-label">Role</span>
            <span className="pp-row-val">{user?.role ?? 'Staff'}</span>
          </div>
          <div className="pp-divider" />
          <button className="pp-logout-btn" onClick={handleLogout} disabled={loggingOut}>
            {loggingOut ? 'Signing out…' : 'Sign out'}
          </button>
        </div>
      )}

      {/* ── Main Content ── */}
      <div className="main-content">
        <header className="page-header">
          <span className="page-title">{meta.label}</span>
          {meta.sub && <span className="page-subtitle">{meta.sub}</span>}
        </header>
        {children}
      </div>
    </div>
  );
};

export default AppLayout;