import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { ApiError, apiFetch } from '../../lib/api';

interface UserRow {
  id: number;
  email: string;
  name: string;
  role: 'SUPER_ADMIN' | 'EDITOR';
  isActive: boolean;
  mustChangePassword: boolean;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'EDITOR' | 'SUPER_ADMIN'>('EDITOR');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const load = async () => {
    const res = await apiFetch<{ items: UserRow[] }>('/api/v1/admin/users');
    setUsers(res.items);
  };

  useEffect(() => {
    void load();
  }, []);

  const createUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    try {
      await apiFetch('/api/v1/admin/users', {
        method: 'POST',
        body: JSON.stringify({ email, name, password, role }),
      });
      setEmail('');
      setName('');
      setPassword('');
      setMsg('User created (will be prompted to change password on first login).');
      await load();
    } catch (error) {
      setErr(error instanceof ApiError ? error.message : 'Failed to create user');
    }
  };

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-primary-900 dark:text-gold-200">
        Manage Admin Users (Super Admin Only)
      </h1>
      {msg && <div className="rounded-xl bg-green-50 p-3 text-sm text-green-800">{msg}</div>}
      {err && <div className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{err}</div>}

      <form
        onSubmit={createUser}
        className="grid gap-3 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard sm:grid-cols-2"
      >
        <input
          type="email"
          required
          placeholder="Email *"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
        />
        <input
          required
          placeholder="Full Name *"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
        />
        <input
          type="password"
          required
          minLength={12}
          placeholder="Temporary Password (min 12 chars, A-z + 0-9) *"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
        />
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as 'EDITOR' | 'SUPER_ADMIN')}
          className="rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
        >
          <option value="EDITOR">EDITOR (Content Only)</option>
          <option value="SUPER_ADMIN">SUPER_ADMIN</option>
        </select>
        <button
          type="submit"
          className="rounded-xl bg-primary-700 px-4 py-2 text-sm font-semibold text-white sm:col-span-2 sm:w-fit"
        >
          Create User
        </button>
      </form>

      <div className="space-y-2">
        {users.map((u) => (
          <div
            key={u.id}
            className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4 text-sm dark:border-primary-800/40 dark:bg-surface-darkCard"
          >
            <div>
              <p className="font-bold">
                {u.name} ({u.email})
              </p>
              <p className="text-xs text-gray-500">
                Role: {u.role} • {u.isActive ? 'Active' : 'Disabled'}
              </p>
            </div>
            <button
              type="button"
              onClick={async () => {
                await apiFetch(`/api/v1/admin/users/${u.id}`, { method: 'DELETE' });
                await load();
              }}
              className="rounded border border-red-200 p-1.5 text-red-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
