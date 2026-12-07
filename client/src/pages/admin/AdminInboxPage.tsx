import { useEffect, useState } from 'react';
import { Download, Trash2 } from 'lucide-react';
import { apiFetch, apiUrl } from '../../lib/api';

interface EnquiryItem {
  id: number;
  parentName: string;
  phone: string;
  childName: string;
  classSought: string;
  message: string | null;
  isRead: boolean;
  status: string;
  createdAt: string;
}

interface ContactItem {
  id: number;
  name: string;
  phone: string | null;
  email: string | null;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export default function AdminInboxPage() {
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [messages, setMessages] = useState<ContactItem[]>([]);
  const [purgeInfo, setPurgeInfo] = useState('');

  const load = async () => {
    const [eRes, mRes] = await Promise.all([
      apiFetch<{ items: EnquiryItem[] }>('/api/v1/admin/enquiries'),
      apiFetch<{ items: ContactItem[] }>('/api/v1/admin/contact-messages'),
    ]);
    setEnquiries(eRes.items);
    setMessages(mRes.items);
  };

  useEffect(() => {
    void load();
  }, []);

  const purgeOld = async () => {
    const res = await apiFetch<{ deletedEnquiries: number; deletedMessages: number }>(
      '/api/v1/admin/enquiries/purge',
      { method: 'POST', body: JSON.stringify({}) },
    );
    setPurgeInfo(
      `Purged ${res.deletedEnquiries} enquiries and ${res.deletedMessages} messages older than retention period.`,
    );
    await load();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-primary-900 dark:text-gold-200">
          Admission Enquiries &amp; Contact Messages
        </h1>
        <div className="flex gap-2">
          <a
            href={apiUrl('/api/v1/admin/enquiries.csv')}
            download
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary-700 px-4 py-2 text-xs font-semibold text-white"
          >
            <Download className="h-4 w-4" />
            Export Enquiries CSV
          </a>
          <button
            type="button"
            onClick={() => void purgeOld()}
            className="rounded-xl border border-amber-500 px-3 py-2 text-xs font-semibold text-amber-800 dark:text-amber-200"
          >
            Run Retention Purge
          </button>
        </div>
      </div>

      {purgeInfo && <div className="rounded-xl bg-blue-50 p-3 text-sm text-blue-800">{purgeInfo}</div>}

      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard">
        <h2 className="text-lg font-bold">Admission Enquiries ({enquiries.length})</h2>
        <div className="mt-4 space-y-3">
          {enquiries.length === 0 ? (
            <p className="text-sm text-gray-500">No enquiries submitted yet.</p>
          ) : (
            enquiries.map((e) => (
              <div
                key={e.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-100 bg-surface-light p-4 dark:border-primary-800/40 dark:bg-surface-dark"
              >
                <div className="text-sm">
                  <p className="font-bold">
                    {e.parentName} ({e.phone}) — Child: {e.childName} [{e.classSought}]
                  </p>
                  {e.message && <p className="mt-1 text-xs text-gray-600 dark:text-gray-300">{e.message}</p>}
                  <p className="mt-1 text-xs text-gray-400">
                    {new Date(e.createdAt).toLocaleString()} • {e.isRead ? 'Read' : 'Unread'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await apiFetch(`/api/v1/admin/enquiries/${e.id}`, {
                        method: 'PATCH',
                        body: JSON.stringify({ isRead: !e.isRead }),
                      });
                      await load();
                    }}
                    className="rounded-lg border px-3 py-1 text-xs font-semibold"
                  >
                    {e.isRead ? 'Mark Unread' : 'Mark Read'}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiFetch(`/api/v1/admin/enquiries/${e.id}`, { method: 'DELETE' });
                      await load();
                    }}
                    className="rounded-lg border border-red-200 p-1.5 text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard">
        <h2 className="text-lg font-bold">Contact Messages ({messages.length})</h2>
        <div className="mt-4 space-y-3">
          {messages.length === 0 ? (
            <p className="text-sm text-gray-500">No contact messages yet.</p>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-100 bg-surface-light p-4 dark:border-primary-800/40 dark:bg-surface-dark"
              >
                <div className="text-sm">
                  <p className="font-bold">
                    {m.name} — {m.subject}
                  </p>
                  <p className="mt-1 text-xs text-gray-600 dark:text-gray-300">{m.message}</p>
                  <p className="mt-1 text-xs text-gray-400">
                    {m.phone || ''} {m.email || ''} • {m.isRead ? 'Read' : 'Unread'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await apiFetch(`/api/v1/admin/contact-messages/${m.id}`, {
                        method: 'PATCH',
                        body: JSON.stringify({ isRead: !m.isRead }),
                      });
                      await load();
                    }}
                    className="rounded-lg border px-3 py-1 text-xs font-semibold"
                  >
                    {m.isRead ? 'Mark Unread' : 'Mark Read'}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiFetch(`/api/v1/admin/contact-messages/${m.id}`, {
                        method: 'DELETE',
                      });
                      await load();
                    }}
                    className="rounded-lg border border-red-200 p-1.5 text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
