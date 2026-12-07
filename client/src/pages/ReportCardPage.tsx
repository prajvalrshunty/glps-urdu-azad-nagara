import { Suspense, lazy } from 'react';
import { CheckCircle2, Download, XCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { SeoHead } from '../components/SeoHead';
import { useSchoolData } from '../context/SchoolContext';
import { apiUrl } from '../lib/api';

const ReportCharts = lazy(() => import('../components/ReportCharts'));

export default function ReportCardPage() {
  const { t, i18n } = useTranslation();
  const { stats, derived, loading } = useSchoolData();
  const pdfUrl = apiUrl(`/api/v1/report-card.pdf?lang=${i18n.language}`);

  const checklist: Array<{ label: string; ok: boolean; note?: string }> = stats
    ? [
        {
          label: t('facilities.items.boysToilets'),
          ok: stats.boysToiletUnits > 0,
          note: `${stats.boysToiletUnits} (${stats.boysToiletCondition})`,
        },
        {
          label: t('facilities.items.girlsToilets'),
          ok: stats.girlsToiletUnits > 0,
          note: `${stats.girlsToiletUnits} (${stats.girlsToiletCondition})`,
        },
        { label: t('facilities.items.staffToilet'), ok: stats.separateStaffToilet },
        { label: t('facilities.items.handwash'), ok: stats.handwashFacility },
        {
          label: t('facilities.items.water'),
          ok: stats.regularAvailability,
          note: stats.drinkingWaterSource,
        },
        { label: t('facilities.items.purifier'), ok: stats.purifierFilter },
        {
          label: t('facilities.items.electricity'),
          ok: stats.electricityConnection && stats.electricityFunctional,
        },
        { label: t('facilities.items.solar'), ok: stats.solar },
        {
          label: t('facilities.items.library'),
          ok: stats.library,
          note: `${stats.books.toLocaleString('en-IN')}`,
        },
        {
          label: t('facilities.items.playground'),
          ok: stats.playground,
          note: stats.playgroundCondition,
        },
        { label: t('facilities.items.smartClass'), ok: stats.smartClassroom && stats.projectorTv },
        { label: t('facilities.items.internet'), ok: stats.internet },
        { label: t('facilities.items.mdm'), ok: stats.midDayMeal && stats.kitchenShed },
        { label: t('facilities.items.health'), ok: stats.firstAidKit && stats.healthCheckDone },
        { label: t('facilities.items.sports'), ok: stats.sportsEquipment && stats.indoorGames },
      ]
    : [];

  return (
    <>
      <SeoHead
        title={t('reportCard.title')}
        description="School Report Card 2025-26 for GLPS (URDU) - AZAD NAGARA, W.NO 6: 253 students, 10 teachers, 14 classrooms, 1,868 library books, 20 computers."
      />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-primary-900 dark:text-gold-200">
              {t('reportCard.title')}
            </h1>
            <p className="mt-1 text-gray-600 dark:text-gray-300">{t('reportCard.subtitle')}</p>
          </div>
          <a
            href={pdfUrl}
            download
            className="inline-flex items-center gap-2 rounded-xl bg-primary-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-800"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            {t('reportCard.downloadPdf')}
          </a>
        </div>

        {/* Derived KPIs */}
        <section className="mt-8">
          <h2 className="text-xl font-bold text-primary-900 dark:text-gold-200">
            {t('reportCard.derivedTitle')}
          </h2>
          {loading || !stats || !derived ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-hidden="true">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-32 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard"
                />
              ))}
            </div>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard">
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  {t('reportCard.studentTeacherRatio')}
                </p>
                <p className="mt-2 text-3xl font-extrabold text-primary-800 dark:text-gold-300" dir="ltr">
                  {derived.studentTeacherRatioFormatted}
                </p>
              </div>
              <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard">
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  {t('reportCard.girlsShare')}
                </p>
                <p className="mt-2 text-3xl font-extrabold text-primary-800 dark:text-gold-300" dir="ltr">
                  {derived.girlsSharePercent}%
                </p>
              </div>
              <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard">
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  {t('reportCard.computersWorking')}
                </p>
                <p className="mt-2 text-3xl font-extrabold text-primary-800 dark:text-gold-300" dir="ltr">
                  {stats.computersFunctional}/{stats.computersAvailable} ({derived.computersFunctionalPercent}%)
                </p>
              </div>
              <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard">
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  {t('reportCard.classroomStatus')}
                </p>
                <p className="mt-2 text-3xl font-extrabold text-primary-800 dark:text-gold-300" dir="ltr">
                  {stats.classroomsGood}/{stats.classroomsTotal}
                </p>
                <p className="mt-1 text-xs text-gray-600 dark:text-gray-300">
                  {t('reportCard.classroomNote')}
                </p>
              </div>
            </div>
          )}
        </section>

        {stats && (
          <Suspense
            fallback={
              <div className="mt-10 grid gap-6 lg:grid-cols-2" aria-hidden="true">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-[360px] rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard"
                  />
                ))}
              </div>
            }
          >
            <ReportCharts stats={stats} />
          </Suspense>
        )}

        {/* Facilities Checklist */}
        {stats && (
          <section className="mt-10 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard">
            <h2 className="text-xl font-bold text-primary-900 dark:text-gold-200">
              {t('reportCard.checklistTitle')}
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {checklist.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 bg-surface-light px-4 py-3 dark:border-primary-800/30 dark:bg-surface-dark"
                >
                  <div className="flex items-center gap-2.5">
                    {item.ok ? (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-primary-600 dark:text-primary-400" aria-label="Yes" />
                    ) : (
                      <XCircle className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" aria-label="No" />
                    )}
                    <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {item.label}
                    </span>
                  </div>
                  {item.note && (
                    <span className="text-xs font-semibold text-gray-600 dark:text-gray-300">
                      {item.note}
                    </span>
                  )}
                </div>
              ))}
            </div>
            <p className="mt-6 border-t border-gray-100 pt-4 text-xs text-gray-600 dark:border-primary-800/30 dark:text-gray-300">
              {t('common.sourceNote')}
            </p>
          </section>
        )}
      </div>
    </>
  );
}
