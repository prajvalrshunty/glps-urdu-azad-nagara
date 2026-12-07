import React, { useEffect, useState } from 'react';
import { ApiError, apiFetch } from '../../lib/api';
import { useSchoolData } from '../../context/SchoolContext';

interface AuditRow {
  id: number;
  userEmail: string | null;
  action: string;
  entity: string;
  entityId: string | null;
  details: string | null;
  createdAt: string;
}

export default function AdminSettingsPage() {
  const { refresh } = useSchoolData();
  const [settings, setSettings] = useState({
    show_hm_phone: 'true',
    contact_email: '',
    facebook_url: '',
    youtube_url: '',
    retention_months: '12',
  });
  const [audit, setAudit] = useState<AuditRow[]>([]);
  const [smtpStatus, setSmtpStatus] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const load = async () => {
    const [sRes, aRes] = await Promise.all([
      apiFetch<{ settings: Record<string, string> }>('/api/v1/admin/settings'),
      apiFetch<{ items: AuditRow[] }>('/api/v1/admin/audit-log?page=1&pageSize=30'),
    ]);
    setSettings({
      show_hm_phone: sRes.settings.show_hm_phone || 'true',
      contact_email: sRes.settings.contact_email || '',
      facebook_url: sRes.settings.facebook_url || '',
      youtube_url: sRes.settings.youtube_url || '',
      retention_months: sRes.settings.retention_months || '12',
    });
    setAudit(aRes.items);
  };

  useEffect(() => {
    void load();
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    try {
      await apiFetch('/api/v1/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(settings),
      });
      await Promise.all([load(), refresh()]);
      setMsg('Settings updated.');
    } catch (error) {
      setErr(error instanceof ApiError ? error.message : 'Failed to save settings');
    }
  };

  const testSmtp = async () => {
    const res = await apiFetch<{ ok: boolean; message: string }>(
      '/api/v1/admin/settings/test-smtp',
      { method: 'POST', body: JSON.stringify({}) },
    );
    setSmtpStatus(res.message);
  };

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-primary-900 dark:text-gold-200">
        Settings &amp; Audit Trail
      </h1>
      {msg && <div className="rounded-xl bg-green-50 p-3 text-sm text-green-800">{msg}</div>}
      {err && <div className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{err}</div>}

      <form
        onSubmit={save}
        className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold">Show HM Phone Publicly</label>
            <select
              value={settings.show_hm_phone}
              onChange={(e) => setSettings({ ...settings, show_hm_phone: e.target.value })}
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
            >
              <option value="true">ON (Show official contact)</option>
              <option value="false">OFF (Hide phone publicly)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold">Enquiry Retention Period</label>
            <select
              value={settings.retention_months}
              onChange={(e) => setSettings({ ...settings, retention_months: e.target.value })}
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
            >
              <option value="6">6 Months</option>
              <option value="12">12 Months (Default)</option>
              <option value="24">24 Months</option>
              <option value="36">36 Months</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold">Public Contact Email (optional)</label>
            <input
              type="email"
              value={settings.contact_email}
              onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })}
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">YouTube URL (optional)</label>
            <input
              type="url"
              value={settings.youtube_url}
              onChange={(e) => setSettings({ ...settings, youtube_url: e.target.value })}
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            className="rounded-xl bg-primary-700 px-5 py-2.5 text-sm font-semibold text-white"
          >
            Save Settings
          </button>
          <button
            type="button"
            onClick={() => void testSmtp()}
            className="rounded-xl border border-primary-700 px-4 py-2.5 text-sm font-semibold text-primary-800 dark:text-gold-300"
          >
            Test SMTP Connection
          </button>
        </div>
        {smtpStatus && <p className="text-xs text-gray-600 dark:text-gray-300">{smtpStatus}</p>}
      </form>

      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard">
        <h2 className="text-lg font-bold">Audit Log (Latest 30 Actions)</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b text-gray-500">
                <th className="py-2 pe-3">Time</th>
                <th className="py-2 pe-3">User</th>
                <th className="py-2 pe-3">Action</th>
                <th className="py-2 pe-3">Entity</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {audit.map((a) => (
                <tr key={a.id}>
                  <td className="py-2 pe-3">{new Date(a.createdAt).toLocaleString()}</td>
                  <td className="py-2 pe-3">{a.userEmail || '-'}</td>
                  <td className="py-2 pe-3 font-semibold">{a.action}</td>
                  <td className="py-2 pe-3">
                    {a.entity} {a.entityId ? `#${a.entityId}` : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
