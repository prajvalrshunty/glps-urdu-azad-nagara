import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../../lib/api';
import type { DataCheckWarning, InternalNote } from '../../types';

interface DashboardData {
  counts: {
    noticesTotal: number;
    noticesPublished: number;
    eventsTotal: number;
    albumsTotal: number;
    staffTotal: number;
    unreadEnquiries: number;
    totalEnquiries: number;
    unreadMessages: number;
    totalMessages: number;
  };
  recentEnquiries: Array<{
    id: number;
    parentName: string;
    phone: string;
    childName: string;
    classSought: string;
    createdAt: string;
  }>;
  recentMessages: Array<{
    id: number;
    name: string;
    subject: string;
    createdAt: string;
  }>;
  dataChecks: DataCheckWarning[];
  internalNotes: InternalNote[];
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [noteInput, setNoteInput] = useState<Record<number, string>>({});
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const res = await apiFetch<DashboardData>('/api/v1/admin/dashboard');
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const toggleNote = async (note: InternalNote) => {
    const nextStatus = note.status === 'OPEN' ? 'RESOLVED' : 'OPEN';
    await apiFetch(`/api/v1/admin/internal-notes/${note.id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        status: nextStatus,
        resolutionNote: noteInput[note.id] ?? note.resolutionNote ?? '',
      }),
    });
    await load();
  };

  if (error) return <p className="text-red-600">{error}</p>;
  if (!data) return <p>Loading dashboard...</p>;

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-primary-900 dark:text-gold-200">
        Admin Dashboard
      </h1>

      {/* Counts */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard">
          <p className="text-xs text-gray-500">Published / Total Notices</p>
          <p className="mt-1 text-2xl font-bold">
            {data.counts.noticesPublished} / {data.counts.noticesTotal}
          </p>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard">
          <p className="text-xs text-gray-500">Unread / Total Enquiries</p>
          <p className="mt-1 text-2xl font-bold text-primary-700 dark:text-gold-300">
            {data.counts.unreadEnquiries} / {data.counts.totalEnquiries}
          </p>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard">
          <p className="text-xs text-gray-500">Unread / Total Messages</p>
          <p className="mt-1 text-2xl font-bold">
            {data.counts.unreadMessages} / {data.counts.totalMessages}
          </p>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard">
          <p className="text-xs text-gray-500">Events / Albums</p>
          <p className="mt-1 text-2xl font-bold">
            {data.counts.eventsTotal} / {data.counts.albumsTotal}
          </p>
        </div>
      </div>

      {/* Data Checks */}
      <section className="rounded-2xl border border-amber-300 bg-amber-50/70 p-6 dark:border-amber-700/50 dark:bg-amber-950/30">
        <h2 className="flex items-center gap-2 text-lg font-bold text-amber-900 dark:text-amber-200">
          <AlertTriangle className="h-5 w-5" />
          Data Quality Checks
        </h2>
        <div className="mt-3 space-y-2">
          {data.dataChecks.length === 0 ? (
            <p className="text-sm text-primary-800">All data checks pass.</p>
          ) : (
            data.dataChecks.map((w) => (
              <div
                key={w.code}
                className="rounded-xl bg-white/80 px-4 py-2.5 text-sm text-gray-800 dark:bg-surface-darkCard dark:text-gray-200"
              >
                <span className="font-semibold">[{w.code}]</span> {w.message}
              </div>
            ))
          )}
        </div>
      </section>

      {/* Internal Survey Notes (ADMIN ONLY) */}
      <section className="rounded-2xl border border-red-200 bg-white p-6 shadow-sm dark:border-red-900/50 dark:bg-surface-darkCard">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-lg font-bold text-red-800 dark:text-red-300">
            <ShieldAlert className="h-5 w-5" />
            Internal Survey Notes (Admin-Only — Never Public)
          </h2>
        </div>

        <div className="mt-4 space-y-4">
          {data.internalNotes.map((note) => (
            <div
              key={note.id}
              className="rounded-xl border border-gray-200 bg-surface-light p-4 dark:border-primary-800/40 dark:bg-surface-dark"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-bold text-red-800">
                    Priority: {note.priorityLevel}
                  </span>
                  {note.immediateActionRequired && (
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
                      Immediate Action Required
                    </span>
                  )}
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      note.status === 'RESOLVED'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-200 text-gray-800'
                    }`}
                  >
                    {note.status}
                  </span>
                </div>
                <span className="text-xs text-gray-500">
                  Surveyor: {note.surveyorName} ({note.surveyorDesignation})
                </span>
              </div>

              <p className="mt-3 text-sm font-semibold text-gray-900 dark:text-white">
                Major Issue Observed: {note.majorIssueObserved}
              </p>

              {note.resolvedAt && (
                <p className="mt-1 flex items-center gap-1 text-xs text-green-700 dark:text-green-300">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Resolved on {new Date(note.resolvedAt).toLocaleDateString()} by{' '}
                  {note.resolvedByEmail}
                  {note.resolutionNote ? ` — "${note.resolutionNote}"` : ''}
                </p>
              )}

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  placeholder="Resolution / follow-up note..."
                  value={noteInput[note.id] ?? note.resolutionNote ?? ''}
                  onChange={(e) =>
                    setNoteInput((prev) => ({ ...prev, [note.id]: e.target.value }))
                  }
                  className="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm dark:border-primary-700 dark:bg-surface-darkCard"
                />
                <button
                  type="button"
                  onClick={() => void toggleNote(note)}
                  className="rounded-lg bg-primary-700 px-4 py-1.5 text-xs font-semibold text-white hover:bg-primary-800"
                >
                  {note.status === 'OPEN' ? 'Mark as resolved' : 'Reopen'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Enquiries & Messages */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard">
          <div className="flex items-center justify-between">
            <h2 className="font-bold">Recent Admission Enquiries</h2>
            <Link to="/admin/inbox" className="text-xs font-semibold text-primary-700 underline">
              Open Inbox
            </Link>
          </div>
          <ul className="mt-3 space-y-2 text-sm">
            {data.recentEnquiries.length === 0 ? (
              <li className="text-gray-500">No enquiries yet.</li>
            ) : (
              data.recentEnquiries.map((e) => (
                <li key={e.id} className="rounded-lg bg-surface-light p-3 dark:bg-surface-dark">
                  <strong>{e.parentName}</strong> ({e.phone}) — {e.childName} ({e.classSought})
                </li>
              ))
            )}
          </ul>
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard">
          <div className="flex items-center justify-between">
            <h2 className="font-bold">Recent Contact Messages</h2>
            <Link to="/admin/inbox" className="text-xs font-semibold text-primary-700 underline">
              Open Inbox
            </Link>
          </div>
          <ul className="mt-3 space-y-2 text-sm">
            {data.recentMessages.length === 0 ? (
              <li className="text-gray-500">No messages yet.</li>
            ) : (
              data.recentMessages.map((m) => (
                <li key={m.id} className="rounded-lg bg-surface-light p-3 dark:bg-surface-dark">
                  <strong>{m.name}</strong>: {m.subject}
                </li>
              ))
            )}
          </ul>
        </section>
      </div>
    </div>
  );
}
