import React, { useState } from 'react';
import { KeyRound } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router-dom';
import { SeoHead } from '../../components/SeoHead';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { ApiError, apiFetch } from '../../lib/api';

export default function AdminChangePasswordPage() {
  const { user, loading, refreshUser, logout } = useAdminAuth();
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!loading && !user) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (newPassword.length < 12) {
      setError('New password must be at least 12 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch('/api/v1/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      await refreshUser();
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to change password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead title="Change Password" noIndex />
      <div className="flex min-h-screen items-center justify-center bg-surface-light px-4 dark:bg-surface-dark">
        <div
          dir="ltr"
          className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 shadow-lg dark:border-primary-800/40 dark:bg-surface-darkCard"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-600 text-white">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                {user?.mustChangePassword ? 'Password Change Required' : 'Change Password'}
              </h1>
              <p className="text-xs text-gray-600 dark:text-gray-300">
                Minimum 12 characters with uppercase, lowercase, and numbers.
              </p>
            </div>
          </div>

          {error && (
            <div role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="cur-pw" className="block text-sm font-semibold">
                Current Password
              </label>
              <input
                id="cur-pw"
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="mt-1 w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm dark:border-primary-700 dark:bg-surface-dark"
              />
            </div>

            <div>
              <label htmlFor="new-pw" className="block text-sm font-semibold">
                New Password
              </label>
              <input
                id="new-pw"
                type="password"
                required
                minLength={12}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="mt-1 w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm dark:border-primary-700 dark:bg-surface-dark"
              />
            </div>

            <div>
              <label htmlFor="conf-pw" className="block text-sm font-semibold">
                Confirm New Password
              </label>
              <input
                id="conf-pw"
                type="password"
                required
                minLength={12}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="mt-1 w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm dark:border-primary-700 dark:bg-surface-dark"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-primary-700 px-4 py-3 text-sm font-bold text-white hover:bg-primary-800 disabled:opacity-60"
            >
              {submitting ? 'Updating...' : 'Update Password'}
            </button>
          </form>

          <button
            type="button"
            onClick={() => void logout()}
            className="mt-4 w-full text-center text-xs text-gray-500 hover:underline"
          >
            Sign out
          </button>
        </div>
      </div>
    </>
  );
}
