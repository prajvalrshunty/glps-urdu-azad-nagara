import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { ApiError, apiFetch } from '../../lib/api';
import type { PageContent, Programme, StaffMember } from '../../types';

export default function AdminStaffPagesPage() {
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [pages, setPages] = useState<PageContent[]>([]);
  const [programmes, setProgrammes] = useState<Programme[]>([]);
  const [editingPage, setEditingPage] = useState<PageContent | null>(null);

  const [newStaff, setNewStaff] = useState({
    nameEn: '',
    nameUr: '',
    roleEn: 'Assistant Teacher',
    roleUr: 'معاون استاد',
    subjectEn: '',
    qualificationEn: '',
    photoUrl: '',
    status: 'PUBLISHED' as 'PUBLISHED' | 'DRAFT',
  });

  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const load = async () => {
    const [st, pg, pr] = await Promise.all([
      apiFetch<{ items: StaffMember[] }>('/api/v1/admin/staff'),
      apiFetch<{ items: PageContent[] }>('/api/v1/admin/pages'),
      apiFetch<{ items: Programme[] }>('/api/v1/admin/programmes'),
    ]);
    setStaff(st.items);
    setPages(pg.items);
    setProgrammes(pr.items);
    if (!editingPage && pg.items.length > 0) setEditingPage(pg.items[0]);
  };

  useEffect(() => {
    void load();
  }, []);

  const uploadStaffPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', 'staff');
    const res = await apiFetch<{ url: string }>('/api/v1/admin/upload/image', {
      method: 'POST',
      body: fd,
    });
    setNewStaff((s) => ({ ...s, photoUrl: res.url }));
  };

  const addStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    try {
      await apiFetch('/api/v1/admin/staff', {
        method: 'POST',
        body: JSON.stringify(newStaff),
      });
      setNewStaff({
        nameEn: '',
        nameUr: '',
        roleEn: 'Assistant Teacher',
        roleUr: 'معاون استاد',
        subjectEn: '',
        qualificationEn: '',
        photoUrl: '',
        status: 'PUBLISHED',
      });
      setMsg('Staff member added.');
      await load();
    } catch (error) {
      setErr(error instanceof ApiError ? error.message : 'Failed to add staff');
    }
  };

  const savePage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPage) return;
    setErr('');
    setMsg('');
    try {
      await apiFetch(`/api/v1/admin/pages/${editingPage.slug}`, {
        method: 'PUT',
        body: JSON.stringify({
          status: editingPage.status,
          titleEn: editingPage.titleEn,
          titleUr: editingPage.titleUr,
          titleKn: editingPage.titleKn,
          contentEn: editingPage.contentEn,
          contentUr: editingPage.contentUr,
          contentKn: editingPage.contentKn,
          isPlaceholder: editingPage.isPlaceholder,
        }),
      });
      setMsg(`Saved page: ${editingPage.slug}`);
      await load();
    } catch (error) {
      setErr(error instanceof ApiError ? error.message : 'Failed to update page');
    }
  };

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-primary-900 dark:text-gold-200">
        Staff, Pages &amp; Programmes
      </h1>
      {msg && <div className="rounded-xl bg-green-50 p-3 text-sm text-green-800">{msg}</div>}
      {err && <div className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{err}</div>}

      {/* Staff Management */}
      <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard">
        <h2 className="text-lg font-bold">Teaching Staff</h2>
        <form onSubmit={addStaff} className="grid gap-3 sm:grid-cols-3">
          <input
            required
            placeholder="Teacher Name (English) *"
            value={newStaff.nameEn}
            onChange={(e) => setNewStaff({ ...newStaff, nameEn: e.target.value })}
            className="rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
          />
          <input
            dir="rtl"
            placeholder="Name (Urdu)"
            value={newStaff.nameUr}
            onChange={(e) => setNewStaff({ ...newStaff, nameUr: e.target.value })}
            className="rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
          />
          <input
            required
            placeholder="Role (e.g. Assistant Teacher)"
            value={newStaff.roleEn}
            onChange={(e) => setNewStaff({ ...newStaff, roleEn: e.target.value })}
            className="rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
          />
          <input
            placeholder="Subject / Class"
            value={newStaff.subjectEn}
            onChange={(e) => setNewStaff({ ...newStaff, subjectEn: e.target.value })}
            className="rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
          />
          <input
            placeholder="Qualification (optional)"
            value={newStaff.qualificationEn}
            onChange={(e) => setNewStaff({ ...newStaff, qualificationEn: e.target.value })}
            className="rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
          />
          <input type="file" accept="image/*" onChange={uploadStaffPhoto} className="text-xs" />
          <button
            type="submit"
            className="rounded-xl bg-primary-700 px-4 py-2 text-sm font-semibold text-white sm:col-span-3 sm:w-fit"
          >
            Add Staff Card
          </button>
        </form>

        <div className="space-y-2">
          {staff.map((m) => (
            <div
              key={m.id}
              className="flex items-center justify-between rounded-xl bg-surface-light p-3 dark:bg-surface-dark"
            >
              <span className="text-sm">
                <strong>{m.nameEn}</strong> — {m.roleEn}
              </span>
              {!m.isHeadMaster && (
                <button
                  type="button"
                  onClick={async () => {
                    await apiFetch(`/api/v1/admin/staff/${m.id}`, { method: 'DELETE' });
                    await load();
                  }}
                  className="rounded border border-red-200 p-1 text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Editable Pages */}
      <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold">Editable Pages (About / HM Message / Admissions)</h2>
          <select
            value={editingPage?.slug || ''}
            onChange={(e) =>
              setEditingPage(pages.find((p) => p.slug === e.target.value) || null)
            }
            className="rounded-lg border px-3 py-1.5 text-sm dark:bg-surface-dark"
          >
            {pages.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.slug} — {p.titleEn}
              </option>
            ))}
          </select>
        </div>

        {editingPage && (
          <form onSubmit={savePage} className="space-y-3">
            <label className="flex items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={editingPage.isPlaceholder}
                onChange={(e) =>
                  setEditingPage({ ...editingPage, isPlaceholder: e.target.checked })
                }
              />
              Mark as placeholder (uncheck once school provides final text)
            </label>
            <div className="grid gap-3 sm:grid-cols-3">
              <textarea
                rows={5}
                value={editingPage.contentEn}
                onChange={(e) =>
                  setEditingPage({ ...editingPage, contentEn: e.target.value })
                }
                className="rounded-lg border p-2.5 text-sm dark:bg-surface-dark"
                placeholder="Content (English)"
              />
              <textarea
                dir="rtl"
                rows={5}
                value={editingPage.contentUr || ''}
                onChange={(e) =>
                  setEditingPage({ ...editingPage, contentUr: e.target.value })
                }
                className="rounded-lg border p-2.5 text-sm dark:bg-surface-dark"
                placeholder="Content (Urdu)"
              />
              <textarea
                rows={5}
                value={editingPage.contentKn || ''}
                onChange={(e) =>
                  setEditingPage({ ...editingPage, contentKn: e.target.value })
                }
                className="rounded-lg border p-2.5 text-sm dark:bg-surface-dark"
                placeholder="Content (Kannada)"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-primary-700 px-5 py-2 text-sm font-semibold text-white"
            >
              Save Page Content
            </button>
          </form>
        )}
      </section>

      {/* Programmes list */}
      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard">
        <h2 className="text-lg font-bold">Active Programmes ({programmes.length})</h2>
        <div className="mt-3 space-y-2 text-sm">
          {programmes.map((p) => (
            <div key={p.id} className="rounded-lg bg-surface-light p-3 dark:bg-surface-dark">
              <strong>{p.titleEn}</strong> ({p.status}) — {p.summaryEn}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
