import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { ApiError, apiFetch } from '../../lib/api';
import type { Notice } from '../../types';

const EMPTY_FORM = {
  id: 0,
  category: 'CIRCULAR' as Notice['category'],
  status: 'DRAFT' as Notice['status'],
  isPinned: false,
  titleEn: '',
  titleUr: '',
  titleKn: '',
  bodyEn: '',
  bodyUr: '',
  bodyKn: '',
  attachmentUrl: '',
  attachmentName: '',
  attachmentType: '',
};

export default function AdminNoticesPage() {
  const [items, setItems] = useState<Notice[]>([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const load = async () => {
    const res = await apiFetch<{ items: Notice[] }>('/api/v1/admin/notices?page=1&pageSize=50');
    setItems(res.items);
  };

  useEffect(() => {
    void load();
  }, []);

  const uploadAttachment = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await apiFetch<{ url: string; originalName: string; mimeType: string }>(
        '/api/v1/admin/upload/attachment',
        { method: 'POST', body: fd },
      );
      setForm((f) => ({
        ...f,
        attachmentUrl: res.url,
        attachmentName: res.originalName,
        attachmentType: res.mimeType,
      }));
      setMsg(`Attached: ${res.originalName}`);
    } catch (error) {
      setErr(error instanceof ApiError ? error.message : 'Attachment upload failed');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    const payload = {
      category: form.category,
      status: form.status,
      isPinned: form.isPinned,
      titleEn: form.titleEn,
      titleUr: form.titleUr || null,
      titleKn: form.titleKn || null,
      bodyEn: form.bodyEn,
      bodyUr: form.bodyUr || null,
      bodyKn: form.bodyKn || null,
      attachmentUrl: form.attachmentUrl || null,
      attachmentName: form.attachmentName || null,
      attachmentType: form.attachmentType || null,
    };

    try {
      if (form.id) {
        await apiFetch(`/api/v1/admin/notices/${form.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setMsg('Notice updated.');
      } else {
        await apiFetch('/api/v1/admin/notices', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setMsg('Notice created.');
      }
      setForm(EMPTY_FORM);
      await load();
    } catch (error) {
      setErr(error instanceof ApiError ? error.message : 'Failed to save notice');
    }
  };

  const editNotice = (n: Notice) => {
    setForm({
      id: n.id,
      category: n.category,
      status: n.status,
      isPinned: n.isPinned,
      titleEn: n.titleEn,
      titleUr: n.titleUr || '',
      titleKn: n.titleKn || '',
      bodyEn: n.bodyEn,
      bodyUr: n.bodyUr || '',
      bodyKn: n.bodyKn || '',
      attachmentUrl: n.attachmentUrl || '',
      attachmentName: n.attachmentName || '',
      attachmentType: n.attachmentType || '',
    });
  };

  const deleteNotice = async (id: number) => {
    await apiFetch(`/api/v1/admin/notices/${id}`, { method: 'DELETE' });
    await load();
  };

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-primary-900 dark:text-gold-200">
        Manage Notices &amp; Circulars
      </h1>

      {msg && <div className="rounded-xl bg-green-50 p-3 text-sm text-green-800">{msg}</div>}
      {err && <div className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{err}</div>}

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard"
      >
        <h2 className="text-lg font-bold">{form.id ? 'Edit Notice' : 'Create Notice'}</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value as Notice['category'] })}
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
            >
              <option value="CIRCULAR">CIRCULAR</option>
              <option value="EXAM">EXAM</option>
              <option value="HOLIDAY">HOLIDAY</option>
              <option value="EVENT">EVENT</option>
              <option value="GENERAL">GENERAL</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold">Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as Notice['status'] })}
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
            >
              <option value="DRAFT">DRAFT</option>
              <option value="PUBLISHED">PUBLISHED</option>
            </select>
          </div>
          <label className="flex items-center gap-2 pt-5 text-sm font-semibold">
            <input
              type="checkbox"
              checked={form.isPinned}
              onChange={(e) => setForm({ ...form, isPinned: e.target.checked })}
            />
            Pin to top
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold">Title (English) *</label>
            <input
              required
              minLength={3}
              value={form.titleEn}
              onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Title (Urdu)</label>
            <input
              dir="rtl"
              value={form.titleUr}
              onChange={(e) => setForm({ ...form, titleUr: e.target.value })}
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Title (Kannada)</label>
            <input
              value={form.titleKn}
              onChange={(e) => setForm({ ...form, titleKn: e.target.value })}
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold">Body (English) *</label>
            <textarea
              required
              minLength={5}
              rows={4}
              value={form.bodyEn}
              onChange={(e) => setForm({ ...form, bodyEn: e.target.value })}
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Body (Urdu)</label>
            <textarea
              dir="rtl"
              rows={4}
              value={form.bodyUr}
              onChange={(e) => setForm({ ...form, bodyUr: e.target.value })}
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Body (Kannada)</label>
            <textarea
              rows={4}
              value={form.bodyKn}
              onChange={(e) => setForm({ ...form, bodyKn: e.target.value })}
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold">
            Attachment (PDF / JPG / PNG / WEBP, max 5 MB)
          </label>
          <input
            type="file"
            accept=".pdf,image/jpeg,image/png,image/webp"
            onChange={uploadAttachment}
            className="mt-1 text-xs"
          />
          {form.attachmentName && (
            <p className="mt-1 text-xs text-primary-700">Current: {form.attachmentName}</p>
          )}
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            className="rounded-xl bg-primary-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-800"
          >
            {form.id ? 'Update Notice' : 'Save Notice'}
          </button>
          {form.id > 0 && (
            <button
              type="button"
              onClick={() => setForm(EMPTY_FORM)}
              className="rounded-xl border px-4 py-2.5 text-sm"
            >
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      <div className="space-y-3">
        {items.map((n) => (
          <div
            key={n.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-4 dark:border-primary-800/40 dark:bg-surface-darkCard"
          >
            <div>
              <div className="flex items-center gap-2 text-xs">
                <span className="rounded bg-primary-100 px-2 py-0.5 font-semibold text-primary-800">
                  {n.category}
                </span>
                <span
                  className={`rounded px-2 py-0.5 font-semibold ${
                    n.status === 'PUBLISHED'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {n.status}
                </span>
              </div>
              <p className="mt-1 font-semibold">{n.titleEn}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => editNotice(n)}
                className="rounded-lg border px-3 py-1.5 text-xs font-semibold hover:bg-gray-50"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => void deleteNotice(n.id)}
                aria-label="Delete notice"
                className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
