import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { SeoHead } from '../../components/SeoHead';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { ApiError, apiFetch } from '../../lib/api';
import type { AdminUser } from '../../types';

export default function AdminLoginPage() {
  const { user, loading, refreshUser } = useAdminAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) {
    return (
      <Navigate
        to={user.mustChangePassword ? '/admin/change-password' : '/admin'}
        replace
      />
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await apiFetch<{ user: AdminUser }>('/api/v1/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      await refreshUser();
      if (res.user.mustChangePassword) {
        navigate('/admin/change-password', { replace: true });
      } else {
        navigate('/admin', { replace: true });
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Login failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead title="Admin Login" noIndex />
      <div className="flex min-h-screen items-center justify-center bg-surface-light px-4 dark:bg-surface-dark">
        <div
          dir="ltr"
          className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 shadow-lg dark:border-primary-800/40 dark:bg-surface-darkCard"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-700 text-gold-200">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-primary-900 dark:text-gold-200">
                School Admin Login
              </h1>
              <p className="text-xs text-gray-600 dark:text-gray-300">
                GLPS (URDU) - AZAD NAGARA, W.NO 6
              </p>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950/60 dark:text-red-200"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-sm font-semibold">
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm dark:border-primary-700 dark:bg-surface-dark"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-sm font-semibold">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm dark:border-primary-700 dark:bg-surface-dark"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-primary-700 px-4 py-3 text-sm font-bold text-white hover:bg-primary-800 disabled:opacity-60"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link to="/" className="text-xs font-medium text-primary-700 hover:underline dark:text-gold-300">
              Return to Public Website
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
