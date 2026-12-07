import { useEffect, useState } from 'react';
import { Paperclip, Pin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead';
import { apiFetch } from '../lib/api';
import { formatDateLocalized, pickLocalized } from '../lib/localize';
import type { Notice } from '../types';

const CATEGORIES = ['ALL', 'CIRCULAR', 'EXAM', 'HOLIDAY', 'EVENT', 'GENERAL'] as const;

export default function NoticesPage() {
  const { t, i18n } = useTranslation();
  const [items, setItems] = useState<Notice[]>([]);
  const [category, setCategory] = useState<string>('ALL');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    apiFetch<{
      items: Notice[];
      pagination: { page: number; totalPages: number };
    }>(`/api/v1/notices?page=${page}&pageSize=10&category=${category}`)
      .then((res) => {
        setItems(res.items);
        setTotalPages(res.pagination.totalPages);
      })
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [page, category]);

  const lang = i18n.language;

  return (
    <>
      <SeoHead title={t('notices.title')} />
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <h1 className="text-3xl font-bold text-primary-900 dark:text-gold-200">
          {t('notices.title')}
        </h1>

        <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter notices">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setPage(1);
              }}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                category === cat
                  ? 'bg-primary-700 text-white'
                  : 'border border-gray-200 bg-white text-gray-700 hover:bg-primary-50 dark:border-primary-800 dark:bg-surface-darkCard dark:text-gray-200'
              }`}
            >
              {t(`notices.${cat.toLowerCase()}`)}
            </button>
          ))}
        </div>

        <div className="mt-6 space-y-4">
          {loading ? (
            <p>{t('common.loading')}</p>
          ) : items.length === 0 ? (
            <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center text-gray-600 dark:border-primary-800/40 dark:bg-surface-darkCard dark:text-gray-300">
              {t('home.noNotices')}
            </div>
          ) : (
            items.map((n) => (
              <article
                key={n.id}
                className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-primary-600/40 dark:border-primary-800/40 dark:bg-surface-darkCard"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500 dark:text-gray-400">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-primary-100 px-2.5 py-0.5 font-semibold text-primary-800 dark:bg-primary-900 dark:text-gold-200">
                      {n.category}
                    </span>
                    {n.isPinned && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-gold-100 px-2 py-0.5 font-semibold text-gold-900">
                        <Pin className="h-3 w-3" /> {t('notices.pinned')}
                      </span>
                    )}
                    {n.attachmentUrl && (
                      <span className="inline-flex items-center gap-1 text-primary-700 dark:text-gold-300">
                        <Paperclip className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </div>
                  <span>{n.publishedAt ? formatDateLocalized(n.publishedAt, lang) : ''}</span>
                </div>
                <h2 className="mt-2 text-lg font-bold text-gray-900 dark:text-white">
                  <Link to={`/notices/${n.id}`} className="hover:text-primary-700 hover:underline dark:hover:text-gold-300">
                    {pickLocalized(lang, n.titleEn, n.titleUr, n.titleKn)}
                  </Link>
                </h2>
                <Link
                  to={`/notices/${n.id}`}
                  className="mt-3 inline-block text-sm font-semibold text-primary-700 hover:underline dark:text-gold-300"
                >
                  {t('common.readMore')}
                </Link>
              </article>
            ))
          )}
        </div>

        {totalPages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-3">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-lg border px-4 py-2 text-sm font-medium disabled:opacity-40"
            >
              {t('notices.prev')}
            </button>
            <span className="text-sm font-medium">
              {page} / {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border px-4 py-2 text-sm font-medium disabled:opacity-40"
            >
              {t('notices.next')}
            </button>
          </div>
        )}
      </div>
    </>
  );
}
