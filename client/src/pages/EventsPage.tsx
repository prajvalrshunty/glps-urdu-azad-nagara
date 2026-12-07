import { useEffect, useState } from 'react';
import { Calendar, Download, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { SeoHead } from '../components/SeoHead';
import { apiFetch, apiUrl } from '../lib/api';
import { formatDateLocalized, pickLocalized } from '../lib/localize';
import type { SchoolEvent } from '../types';

export default function EventsPage() {
  const { t, i18n } = useTranslation();
  const [upcoming, setUpcoming] = useState<SchoolEvent[]>([]);
  const [past, setPast] = useState<SchoolEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch<{ items: SchoolEvent[] }>('/api/v1/events?filter=upcoming'),
      apiFetch<{ items: SchoolEvent[] }>('/api/v1/events?filter=past'),
    ])
      .then(([u, p]) => {
        setUpcoming(u.items);
        setPast(p.items);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const lang = i18n.language;

  const renderList = (list: SchoolEvent[], emptyMsg: string) =>
    list.length === 0 ? (
      <p className="rounded-xl bg-white p-5 text-sm text-gray-600 dark:bg-surface-darkCard dark:text-gray-300">
        {emptyMsg}
      </p>
    ) : (
      <div className="space-y-4">
        {list.map((ev) => (
          <article
            key={ev.id}
            className="card-hover rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard"
          >
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-700 dark:text-gold-300">
              <Calendar className="h-4 w-4" aria-hidden="true" />
              {formatDateLocalized(ev.startDate, lang)}
            </p>
            <h3 className="mt-2 text-lg font-bold text-gray-900 dark:text-white">
              {pickLocalized(lang, ev.titleEn, ev.titleUr, ev.titleKn)}
            </h3>
            <p className="mt-2 text-sm text-gray-700 dark:text-gray-200">
              {pickLocalized(lang, ev.descriptionEn, ev.descriptionUr, ev.descriptionKn)}
            </p>
            {ev.locationEn && (
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                {pickLocalized(lang, ev.locationEn, ev.locationUr, ev.locationKn)}
              </p>
            )}
          </article>
        ))}
      </div>
    );

  return (
    <>
      <SeoHead title={t('events.title')} />
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-bold text-primary-900 dark:text-gold-200">
            {t('events.title')}
          </h1>
          <a
            href={apiUrl('/api/v1/events.ics')}
            download
            className="inline-flex items-center gap-2 rounded-xl border border-primary-700 bg-white px-4 py-2.5 text-sm font-semibold text-primary-800 hover:bg-primary-50 dark:border-gold-400 dark:bg-surface-darkCard dark:text-gold-200"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            {t('events.downloadIcs')}
          </a>
        </div>

        {loading ? (
          <p className="mt-8">{t('common.loading')}</p>
        ) : (
          <div className="mt-8 space-y-10">
            <section>
              <h2 className="mb-4 text-xl font-bold text-primary-900 dark:text-gold-200">
                {t('events.upcoming')}
              </h2>
              {renderList(upcoming, t('home.noEvents'))}
            </section>
            <section>
              <h2 className="mb-4 text-xl font-bold text-primary-900 dark:text-gold-200">
                {t('events.past')}
              </h2>
              {renderList(past, t('home.noEvents'))}
            </section>
          </div>
        )}
      </div>
    </>
  );
}
