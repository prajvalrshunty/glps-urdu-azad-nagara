import { useEffect, useState } from 'react';
import { Award, BookOpenCheck, HeartPulse, Landmark, Utensils } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { SeoHead } from '../components/SeoHead';
import { apiFetch } from '../lib/api';
import { pickLocalized } from '../lib/localize';
import type { Programme } from '../types';

const ICONS: Record<string, typeof Award> = {
  Utensils,
  BookOpenCheck,
  Landmark,
  HeartPulse,
  Award,
};

export default function ProgrammesPage() {
  const { t, i18n } = useTranslation();
  const [items, setItems] = useState<Programme[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ items: Programme[] }>('/api/v1/programmes')
      .then((res) => setItems(res.items))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  const lang = i18n.language;

  return (
    <>
      <SeoHead title={t('programmes.title')} />
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <h1 className="text-3xl font-bold text-primary-900 dark:text-gold-200">
          {t('programmes.title')}
        </h1>
        <p className="mt-2 text-gray-600 dark:text-gray-300">{t('programmes.subtitle')}</p>

        {loading ? (
          <p className="mt-8">{t('common.loading')}</p>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {items.map((p) => {
              const Icon = ICONS[p.iconName] || Award;
              return (
                <article
                  key={p.id}
                  className="card-hover group rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-neutral-100 text-neutral-900 transition-colors duration-200 group-hover:bg-neutral-900 group-hover:text-gold-300 dark:bg-neutral-800 dark:text-gold-300">
                    <Icon className="h-6 w-6 transition-transform duration-200 group-hover:scale-110" aria-hidden="true" />
                  </div>
                  <h2 className="mt-4 text-xl font-bold text-gray-900 dark:text-white">
                    {pickLocalized(lang, p.titleEn, p.titleUr, p.titleKn)}
                  </h2>
                  <p className="mt-2 text-sm font-medium text-primary-700 dark:text-gold-300">
                    {pickLocalized(lang, p.summaryEn, p.summaryUr, p.summaryKn)}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-gray-700 dark:text-gray-200">
                    {pickLocalized(lang, p.detailsEn, p.detailsUr, p.detailsKn)}
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
