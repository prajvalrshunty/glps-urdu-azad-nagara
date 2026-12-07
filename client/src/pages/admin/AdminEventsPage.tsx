import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { ApiError, apiFetch } from '../../lib/api';
import type { SchoolEvent } from '../../types';

const EMPTY_EVENT = {
  id: 0,
  status: 'PUBLISHED' as 'DRAFT' | 'PUBLISHED',
  titleEn: '',
  titleUr: '',
  titleKn: '',
  descriptionEn: '',
  descriptionUr: '',
  descriptionKn: '',
  locationEn: '',
  startDate: new Date().toISOString().slice(0, 10),
  allDay: true,
};

export default function AdminEventsPage() {
  const [items, setItems] = useState<SchoolEvent[]>([]);
  const [form, setForm] = useState(EMPTY_EVENT);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const load = async () => {
    const res = await apiFetch<{ items: SchoolEvent[] }>('/api/v1/admin/events');
    setItems(res.items);
  };

  useEffect(() => {
    void load();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    const payload = {
      status: form.status,
      titleEn: form.titleEn,
      titleUr: form.titleUr || null,
      titleKn: form.titleKn || null,
      descriptionEn: form.descriptionEn,
      descriptionUr: form.descriptionUr || null,
      descriptionKn: form.descriptionKn || null,
      locationEn: form.locationEn || null,
      startDate: form.startDate,
      allDay: form.allDay,
    };
    try {
      if (form.id) {
        await apiFetch(`/api/v1/admin/events/${form.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setMsg('Event updated.');
      } else {
        await apiFetch('/api/v1/admin/events', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setMsg('Event created.');
      }
      setForm(EMPTY_EVENT);
      await load();
    } catch (error) {
      setErr(error instanceof ApiError ? error.message : 'Failed to save event');
    }
  };

  const remove = async (id: number) => {
    await apiFetch(`/api/v1/admin/events/${id}`, { method: 'DELETE' });
    await load();
  };

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-primary-900 dark:text-gold-200">Manage Events</h1>
      {msg && <div className="rounded-xl bg-green-50 p-3 text-sm text-green-800">{msg}</div>}
      {err && <div className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{err}</div>}

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard"
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold">Date *</label>
            <input
              type="date"
              required
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as 'DRAFT' | 'PUBLISHED' })}
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
            >
              <option value="PUBLISHED">PUBLISHED</option>
              <option value="DRAFT">DRAFT</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold">Location (English)</label>
            <input
              value={form.locationEn}
              onChange={(e) => setForm({ ...form, locationEn: e.target.value })}
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <input
            required
            placeholder="Title (English) *"
            value={form.titleEn}
            onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
            className="rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
          />
          <input
            dir="rtl"
            placeholder="Title (Urdu)"
            value={form.titleUr}
            onChange={(e) => setForm({ ...form, titleUr: e.target.value })}
            className="rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
          />
          <input
            placeholder="Title (Kannada)"
            value={form.titleKn}
            onChange={(e) => setForm({ ...form, titleKn: e.target.value })}
            className="rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <textarea
            required
            rows={3}
            placeholder="Description (English) *"
            value={form.descriptionEn}
            onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })}
            className="rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
          />
          <textarea
            dir="rtl"
            rows={3}
            placeholder="Description (Urdu)"
            value={form.descriptionUr}
            onChange={(e) => setForm({ ...form, descriptionUr: e.target.value })}
            className="rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
          />
          <textarea
            rows={3}
            placeholder="Description (Kannada)"
            value={form.descriptionKn}
            onChange={(e) => setForm({ ...form, descriptionKn: e.target.value })}
            className="rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
          />
        </div>

        <button
          type="submit"
          className="rounded-xl bg-primary-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-800"
        >
          {form.id ? 'Update Event' : 'Add Event'}
        </button>
      </form>

      <div className="space-y-3">
        {items.map((ev) => (
          <div
            key={ev.id}
            className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4 dark:border-primary-800/40 dark:bg-surface-darkCard"
          >
            <div>
              <p className="text-xs text-gray-500">
                {ev.startDate.slice(0, 10)} • {ev.status}
              </p>
              <p className="font-semibold">{ev.titleEn}</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() =>
                  setForm({
                    id: ev.id,
                    status: ev.status,
                    titleEn: ev.titleEn,
                    titleUr: ev.titleUr || '',
                    titleKn: ev.titleKn || '',
                    descriptionEn: ev.descriptionEn,
                    descriptionUr: ev.descriptionUr || '',
                    descriptionKn: ev.descriptionKn || '',
                    locationEn: ev.locationEn || '',
                    startDate: ev.startDate.slice(0, 10),
                    allDay: ev.allDay,
                  })
                }
                className="rounded-lg border px-3 py-1 text-xs font-semibold"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => void remove(ev.id)}
                className="rounded-lg border border-red-200 p-1.5 text-red-600"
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
