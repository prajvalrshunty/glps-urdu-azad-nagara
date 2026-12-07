import { useEffect, useState } from 'react';
import { UserRound } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { SeoHead } from '../components/SeoHead';
import { useSchoolData } from '../context/SchoolContext';
import { apiFetch, apiUrl } from '../lib/api';
import { pickLocalized } from '../lib/localize';
import type { StaffMember } from '../types';

export default function StaffPage() {
  const { t, i18n } = useTranslation();
  const { stats } = useSchoolData();
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ items: StaffMember[] }>('/api/v1/staff')
      .then((res) => setStaff(res.items))
      .catch(() => setStaff([]))
      .finally(() => setLoading(false));
  }, []);

  const lang = i18n.language;

  return (
    <>
      <SeoHead title={t('staff.title')} />
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <h1 className="text-3xl font-bold text-primary-900 dark:text-gold-200">
          {t('staff.title')}
        </h1>
        <p className="mt-2 text-gray-600 dark:text-gray-300">{t('staff.subtitle')}</p>

        {/* Staff Counts Summary */}
        <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard">
          <h2 className="text-lg font-bold text-primary-900 dark:text-gold-200">
            {t('staff.summaryTitle')}
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-xl bg-surface-light p-4 dark:bg-surface-dark">
              <p className="text-2xl font-extrabold text-primary-800 dark:text-gold-300">
                {stats?.teachers ?? 10}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-300">
                {t('staff.workingTeachers')}
              </p>
            </div>
            <div className="rounded-xl bg-surface-light p-4 dark:bg-surface-dark">
              <p className="text-2xl font-extrabold text-primary-800 dark:text-gold-300">
                {stats?.sanctionedPosts ?? 11}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-300">
                {t('staff.sanctionedPosts')}
              </p>
            </div>
            <div className="rounded-xl bg-surface-light p-4 dark:bg-surface-dark">
              <p className="text-2xl font-extrabold text-primary-800 dark:text-gold-300">
                {stats?.vacantPosts ?? 1}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-300">
                {t('staff.vacantPosts')}
              </p>
            </div>
            <div className="rounded-xl bg-surface-light p-4 dark:bg-surface-dark">
              <p className="text-2xl font-extrabold text-primary-800 dark:text-gold-300">
                {stats?.contractGuestTeachers ?? 1}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-300">
                {t('staff.guestTeachers')}
              </p>
            </div>
          </div>
        </section>

        {/* Staff Cards */}
        <section className="mt-8">
          {loading ? (
            <p>{t('common.loading')}</p>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {staff.map((m) => (
                <article
                  key={m.id}
                  className="card-hover group rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard"
                >
                  {m.photoUrl ? (
                    <img
                      src={apiUrl(m.photoUrl)}
                      alt={m.nameEn}
                      loading="lazy"
                      className="h-20 w-20 rounded-2xl object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-50 text-primary-700 dark:bg-primary-900 dark:text-gold-300">
                      <UserRound className="h-8 w-8" aria-hidden="true" />
                    </div>
                  )}
                  <h2 className="mt-4 text-lg font-bold text-gray-900 dark:text-white">
                    {pickLocalized(lang, m.nameEn, m.nameUr, m.nameKn)}
                  </h2>
                  <p className="text-sm font-semibold text-primary-700 dark:text-gold-300">
                    {pickLocalized(lang, m.roleEn, m.roleUr, m.roleKn)}
                  </p>
                  {m.subjectEn && (
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                      {pickLocalized(lang, m.subjectEn, m.subjectUr, m.subjectKn)}
                    </p>
                  )}
                  {m.qualificationEn && (
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      {pickLocalized(
                        lang,
                        m.qualificationEn,
                        m.qualificationUr,
                        m.qualificationKn,
                      )}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}

          {staff.length <= 1 && (
            <p className="mt-6 rounded-xl border border-dashed border-gold-400/70 bg-white p-4 text-sm text-gray-600 dark:bg-surface-darkCard dark:text-gray-300">
              {t('staff.teacherCardsPending')}
            </p>
          )}
        </section>
      </div>
    </>
  );
}
