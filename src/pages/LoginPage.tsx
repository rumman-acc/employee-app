/**
 *
 * Split-panel login: geometric dark left + clean form right.
 * Redirects to the originally attempted URL after successful login.
 */

import { useState, type FormEvent } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import '../css/Login.css'

// ── Tiny inline hook for form field state ────────────────────────────────────
const useField = (init = '') => {
    const [value, setValue] = useState(init);
    return { value, onChange: (e: React.ChangeEvent<HTMLInputElement>) => setValue(e.target.value) };
};

// ── Component ─────────────────────────────────────────────────────────────────
const LoginPage = () => {
    const { login, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/';

    const emailField = useField('');
    const passwordField = useField('');
    const [showPw, setShowPw] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Already logged in
    if (isAuthenticated) { navigate(from, { replace: true }); return null; }

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError(null);
        if (!emailField.value.trim() || !passwordField.value) {
            setError('Please enter your email and password.');
            return;
        }
        setLoading(true);
        try {
            await login(emailField.value.trim(), passwordField.value);
            navigate(from, { replace: true });
        } catch (err: any) {
            const msg = err?.response?.data?.message ?? 'Invalid credentials. Please try again.';
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="lp-root">

            {/* ── Left decorative panel ── */}
            <div className="lp-left">
                <div className="lp-grid" />
                <div className="lp-orb" />
                <div className="lp-bar" />

                <div className="lp-brand">
                    <div className="lp-brand-mark">HR SYSTEM</div>
                </div>

                <div className="lp-tagline">
                    <h1>Manage your<br /><span>workforce</span><br />intelligently.</h1>
                    <p>A unified platform for HR operations — from onboarding to insights, built for scale.</p>
                </div>

                <div className="lp-stats">
                    <div>
                        <div className="lp-stat-label">Employees</div>
                        <div className="lp-stat-value">2,400+</div>
                    </div>
                    <div>
                        <div className="lp-stat-label">Departments</div>
                        <div className="lp-stat-value">18</div>
                    </div>
                    <div>
                        <div className="lp-stat-label">Uptime</div>
                        <div className="lp-stat-value">99.9%</div>
                    </div>
                </div>
            </div>

            {/* ── Right form panel ── */}
            <div className="lp-right">
                <div className="lp-form-header">
                    <p className="lp-eyebrow">Secure Access</p>
                    <h2 className="lp-form-title">Welcome back</h2>
                    <p className="lp-form-sub">Sign in to your HR dashboard</p>
                </div>

                <form className="lp-form" onSubmit={handleSubmit} noValidate>

                    {/* Email */}
                    <div className="lp-field">
                        <label className="lp-label" htmlFor="lp-email">Email address</label>
                        <div className="lp-input-wrap">
                            <input
                                id="lp-email"
                                type="email"
                                autoComplete="email"
                                placeholder="you@company.com"
                                className={`lp-input${error ? ' error' : ''}`}
                                {...emailField}
                            />
                            <span className="lp-input-icon">
                                <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                                    <rect x="1" y="3" width="13" height="9" rx="2" stroke="currentColor" strokeWidth="1.3" />
                                    <path d="M1 5.5L7.5 9L14 5.5" stroke="currentColor" strokeWidth="1.3" />
                                </svg>
                            </span>
                        </div>
                    </div>

                    {/* Password */}
                    <div className="lp-field">
                        <label className="lp-label" htmlFor="lp-password">Password</label>
                        <div className="lp-input-wrap">
                            <input
                                id="lp-password"
                                type={showPw ? 'text' : 'password'}
                                autoComplete="current-password"
                                placeholder="••••••••"
                                className={`lp-input${error ? ' error' : ''}`}
                                {...passwordField}
                            />
                            <span
                                className="lp-input-icon"
                                onClick={() => setShowPw((p) => !p)}
                                role="button"
                                aria-label={showPw ? 'Hide password' : 'Show password'}
                            >
                                {showPw ? (
                                    <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                                        <path d="M1 8C2.5 5 4.8 3.5 7.5 3.5S12.5 5 14 8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                                        <path d="M1 8C2.5 11 4.8 12.5 7.5 12.5S12.5 11 14 8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                                        <circle cx="7.5" cy="8" r="2" stroke="currentColor" strokeWidth="1.3" />
                                    </svg>
                                ) : (
                                    <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                                        <path d="M2 2L13 13M6.2 5.3C6.6 5.1 7 5 7.5 5c1.7 0 3 1.3 3 3 0 .5-.1.9-.3 1.3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                                        <path d="M4 3.8C2.6 4.8 1.6 6.2 1 7.5c1.5 3 4 4.5 6.5 4.5 1.4 0 2.8-.5 4-1.3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                                    </svg>
                                )}
                            </span>
                        </div>
                    </div>

                    {/* Error */}
                    {error && (
                        <div className="lp-error" role="alert">
                            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ flexShrink: 0, marginTop: 1 }}>
                                <circle cx="7" cy="7" r="6" stroke="#EF4444" strokeWidth="1.3" />
                                <path d="M7 4V7.5M7 9.5V10" stroke="#EF4444" strokeWidth="1.3" strokeLinecap="round" />
                            </svg>
                            {error}
                        </div>
                    )}

                    {/* Submit */}
                    <button type="submit" className="lp-btn" disabled={loading}>
                        {loading ? (
                            <><div className="lp-spinner" /> Signing in…</>
                        ) : (
                            <>Sign in
                                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                                    <path d="M3 7H11M8 4L11 7L8 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </>
                        )}
                    </button>

                </form>

                <div className="lp-footer">
                    Protected by JWT authentication · Contact IT for access issues
                </div>
            </div>

        </div>
    );
};

export default LoginPage;