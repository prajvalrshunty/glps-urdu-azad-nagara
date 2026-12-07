import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { GeometricDivider, PlaceholderBadge } from '../components/Decorations';
import { SeoHead } from '../components/SeoHead';
import { useSchoolData } from '../context/SchoolContext';
import { apiFetch } from '../lib/api';
import { pickLocalized } from '../lib/localize';
import type { PageContent } from '../types';

export default function AboutPage() {
  const { t, i18n } = useTranslation();
  const { school } = useSchoolData();
  const [aboutPage, setAboutPage] = useState<PageContent | null>(null);
  const [hmPage, setHmPage] = useState<PageContent | null>(null);
  const [visionPage, setVisionPage] = useState<PageContent | null>(null);

  useEffect(() => {
    apiFetch<{ page: PageContent }>('/api/v1/pages/about')
      .then((r) => setAboutPage(r.page))
      .catch(() => null);
    apiFetch<{ page: PageContent }>('/api/v1/pages/hm-message')
      .then((r) => setHmPage(r.page))
      .catch(() => null);
    apiFetch<{ page: PageContent }>('/api/v1/pages/vision-mission')
      .then((r) => setVisionPage(r.page))
      .catch(() => null);
  }, []);

  const lang = i18n.language;

  const profileRows: Array<[string, string]> = school
    ? [
        [t('about.fields.dise'), school.diseCode],
        [t('about.fields.type'), school.type],
        [t('about.fields.medium'), school.medium],
        [t('about.fields.ownership'), school.buildingOwnership],
        [t('about.fields.block'), school.block],
        [t('about.fields.constituency'), school.constituency],
        [t('about.fields.cityState'), `${school.city}, ${school.state}, ${school.country}`],
        [t('about.fields.ward'), school.ward],
        [t('about.fields.headMaster'), school.headMaster],
        [
          t('about.fields.landArea'),
          school.landAreaAcres != null
            ? `${school.landAreaAcres} acres`
            : t('common.notRecorded'),
        ],
        [t('about.fields.surveyDate'), school.surveyDate],
      ]
    : [];

  return (
    <>
      <SeoHead title={t('about.title')} />
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <h1 className="text-3xl font-bold text-primary-900 dark:text-gold-200">
          {t('about.title')}
        </h1>

        {aboutPage && (
          <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard">
            {aboutPage.isPlaceholder && (
              <div className="mb-3">
                <PlaceholderBadge text={t('common.placeholderBadge')} />
              </div>
            )}
            <p className="whitespace-pre-line text-gray-700 dark:text-gray-200">
              {pickLocalized(lang, aboutPage.contentEn, aboutPage.contentUr, aboutPage.contentKn)}
            </p>
          </section>
        )}

        <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard">
          <h2 className="text-xl font-bold text-primary-900 dark:text-gold-200">
            {t('about.profileTitle')}
          </h2>
          <dl className="mt-4 divide-y divide-gray-100 dark:divide-primary-800/40">
            {profileRows.map(([label, val]) => (
              <div key={label} className="grid gap-1 py-3 sm:grid-cols-3 sm:gap-4">
                <dt className="text-sm font-semibold text-gray-600 dark:text-gray-300">
                  {label}
                </dt>
                <dd className="text-sm font-medium text-gray-900 dark:text-white sm:col-span-2">
                  {val}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <GeometricDivider />

        <div className="grid gap-6 md:grid-cols-2">
          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard">
            <h2 className="text-xl font-bold text-primary-900 dark:text-gold-200">
              {t('about.hmMessageTitle')}
            </h2>
            {hmPage?.isPlaceholder && (
              <div className="mt-2">
                <PlaceholderBadge text={t('common.placeholderBadge')} />
              </div>
            )}
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-gray-700 dark:text-gray-200">
              {hmPage
                ? pickLocalized(lang, hmPage.contentEn, hmPage.contentUr, hmPage.contentKn)
                : ''}
            </p>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard">
            <h2 className="text-xl font-bold text-primary-900 dark:text-gold-200">
              {t('about.visionTitle')}
            </h2>
            {visionPage?.isPlaceholder && (
              <div className="mt-2">
                <PlaceholderBadge text={t('common.placeholderBadge')} />
              </div>
            )}
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-gray-700 dark:text-gray-200">
              {visionPage
                ? pickLocalized(
                    lang,
                    visionPage.contentEn,
                    visionPage.contentUr,
                    visionPage.contentKn,
                  )
                : ''}
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
