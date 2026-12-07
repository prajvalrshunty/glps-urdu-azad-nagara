import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { ApiError, apiFetch, apiUrl } from '../../lib/api';
import type { GalleryAlbum } from '../../types';

export default function AdminGalleryPage() {
  const [albums, setAlbums] = useState<GalleryAlbum[]>([]);
  const [titleEn, setTitleEn] = useState('');
  const [titleUr, setTitleUr] = useState('');
  const [status, setStatus] = useState<'DRAFT' | 'PUBLISHED'>('PUBLISHED');

  const [selectedAlbumId, setSelectedAlbumId] = useState<number>(0);
  const [altText, setAltText] = useState('');
  const [captionEn, setCaptionEn] = useState('');
  const [consentConfirmed, setConsentConfirmed] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const load = async () => {
    const res = await apiFetch<{ items: GalleryAlbum[] }>('/api/v1/admin/gallery');
    setAlbums(res.items);
    if (res.items.length > 0 && !selectedAlbumId) {
      setSelectedAlbumId(res.items[0].id);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const createAlbum = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    try {
      await apiFetch('/api/v1/admin/gallery', {
        method: 'POST',
        body: JSON.stringify({ titleEn, titleUr: titleUr || null, status }),
      });
      setTitleEn('');
      setTitleUr('');
      setMsg('Album created.');
      await load();
    } catch (error) {
      setErr(error instanceof ApiError ? error.message : 'Failed to create album');
    }
  };

  const uploadPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    if (!selectedAlbumId || !file) {
      setErr('Please select an album and an image file.');
      return;
    }
    if (!consentConfirmed) {
      setErr('Parental consent confirmation / no identifiable children checkbox is mandatory.');
      return;
    }
    const fd = new FormData();
    fd.append('image', file);
    fd.append('altText', altText);
    fd.append('captionEn', captionEn);
    fd.append('consentConfirmed', 'true');

    try {
      await apiFetch(`/api/v1/admin/gallery/${selectedAlbumId}/images`, {
        method: 'POST',
        body: fd,
      });
      setAltText('');
      setCaptionEn('');
      setConsentConfirmed(false);
      setFile(null);
      setMsg('Photo uploaded.');
      await load();
    } catch (error) {
      setErr(error instanceof ApiError ? error.message : 'Photo upload failed');
    }
  };

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-primary-900 dark:text-gold-200">
        Manage Photo Gallery
      </h1>
      {msg && <div className="rounded-xl bg-green-50 p-3 text-sm text-green-800">{msg}</div>}
      {err && <div className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{err}</div>}

      <div className="grid gap-6 lg:grid-cols-2">
        <form
          onSubmit={createAlbum}
          className="space-y-3 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard"
        >
          <h2 className="font-bold">Create Album</h2>
          <input
            required
            placeholder="Album Title (English) *"
            value={titleEn}
            onChange={(e) => setTitleEn(e.target.value)}
            className="w-full rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
          />
          <input
            dir="rtl"
            placeholder="Album Title (Urdu)"
            value={titleUr}
            onChange={(e) => setTitleUr(e.target.value)}
            className="w-full rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as 'DRAFT' | 'PUBLISHED')}
            className="w-full rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
          >
            <option value="PUBLISHED">PUBLISHED</option>
            <option value="DRAFT">DRAFT</option>
          </select>
          <button
            type="submit"
            className="rounded-xl bg-primary-700 px-4 py-2 text-sm font-semibold text-white"
          >
            Create Album
          </button>
        </form>

        <form
          onSubmit={uploadPhoto}
          className="space-y-3 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard"
        >
          <h2 className="font-bold">Upload Photo to Album</h2>
          <select
            value={selectedAlbumId}
            onChange={(e) => setSelectedAlbumId(Number(e.target.value))}
            className="w-full rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
          >
            {albums.map((a) => (
              <option key={a.id} value={a.id}>
                {a.titleEn}
              </option>
            ))}
          </select>
          <input
            required
            placeholder="Descriptive Alt Text *"
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            className="w-full rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
          />
          <input
            placeholder="Caption (English)"
            value={captionEn}
            onChange={(e) => setCaptionEn(e.target.value)}
            className="w-full rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
          />
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="text-xs"
          />
          <label className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs font-medium text-amber-900">
            <input
              type="checkbox"
              checked={consentConfirmed}
              onChange={(e) => setConsentConfirmed(e.target.checked)}
            />
            <span>Parental consent obtained / no identifiable children appear in this image *</span>
          </label>
          <button
            type="submit"
            className="rounded-xl bg-primary-700 px-4 py-2 text-sm font-semibold text-white"
          >
            Upload Photo
          </button>
        </form>
      </div>

      <div className="space-y-4">
        {albums.map((a) => (
          <div
            key={a.id}
            className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-primary-800/40 dark:bg-surface-darkCard"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold">
                {a.titleEn} ({a.status})
              </h3>
              <button
                type="button"
                onClick={async () => {
                  await apiFetch(`/api/v1/admin/gallery/${a.id}`, { method: 'DELETE' });
                  await load();
                }}
                className="rounded-lg border border-red-200 p-1.5 text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-6">
              {a.images.map((img) => (
                <div key={img.id} className="relative">
                  <img
                    src={apiUrl(img.thumbnailUrl || img.url)}
                    alt={img.altText}
                    className="aspect-square w-full rounded-lg object-cover"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      await apiFetch(`/api/v1/admin/gallery/images/${img.id}`, {
                        method: 'DELETE',
                      });
                      await load();
                    }}
                    className="absolute end-1 top-1 rounded bg-red-600 p-1 text-white"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
