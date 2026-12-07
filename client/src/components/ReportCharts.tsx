import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { Stats } from '../types';

export default function ReportCharts({ stats }: { stats: Stats }) {
  const { t, i18n } = useTranslation();
  const chartsRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = chartsRef.current;
    if (!el) return;
    const timer = window.setTimeout(() => {
      el.querySelectorAll('[aria-hidden="true"] [tabindex]').forEach((node) => {
        node.removeAttribute('tabindex');
      });
    }, 100);
    return () => window.clearTimeout(timer);
  }, [stats, i18n.language]);

  const genderData = [
    { name: t('reportCard.boys'), value: stats.boys, color: '#196347' },
    { name: t('reportCard.girls'), value: stats.girls, color: '#d4a135' },
  ];

  const categoryData = [
    { name: t('reportCard.minority'), count: stats.minority },
    { name: t('reportCard.cwsn'), count: stats.cwsn },
    { name: t('reportCard.sc'), count: stats.sc },
    { name: t('reportCard.st'), count: stats.st },
    { name: t('reportCard.obc'), count: stats.obc },
  ];

  const staffData = [
    { name: t('reportCard.sanctioned'), count: stats.sanctionedPosts },
    { name: t('reportCard.working'), count: stats.teachers },
    { name: t('reportCard.vacant'), count: stats.vacantPosts },
    { name: t('reportCard.guest'), count: stats.contractGuestTeachers },
  ];

  const digitalClassroomData = [
    {
      name: t('home.classrooms'),
      primary: stats.classroomsGood,
      secondary: stats.classroomsTotal,
    },
    {
      name: t('home.computers'),
      primary: stats.computersFunctional,
      secondary: stats.computersAvailable,
    },
  ];

  return (
    <section ref={chartsRef} className="mt-10 grid gap-6 lg:grid-cols-2">
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard">
        <h2 className="text-lg font-bold text-primary-900 dark:text-gold-200">
          {t('reportCard.boysVsGirlsTitle')}
        </h2>
        <p className="sr-only">
          {t('reportCard.boys')}: {stats.boys}, {t('reportCard.girls')}: {stats.girls}
        </p>
        <div className="mt-4 h-72" dir="ltr" aria-hidden="true">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart accessibilityLayer={false}>
              <Pie
                data={genderData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={58}
                outerRadius={96}
                paddingAngle={4}
                isAnimationActive={false}
                label={({ name, value }) => `${name}: ${value}`}
              >
                {genderData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard">
        <h2 className="text-lg font-bold text-primary-900 dark:text-gold-200">
          {t('reportCard.categoryTitle')}
        </h2>
        <p className="mt-1 text-xs text-gray-600 dark:text-gray-300">
          {t('reportCard.categoryNote')}
        </p>
        <div className="mt-4 h-64" dir="ltr" aria-hidden="true">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryData} accessibilityLayer={false}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#196347" radius={[6, 6, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard">
        <h2 className="text-lg font-bold text-primary-900 dark:text-gold-200">
          {t('reportCard.staffTitle')}
        </h2>
        <p className="sr-only">
          {t('reportCard.sanctioned')}: {stats.sanctionedPosts}, {t('reportCard.working')}:{' '}
          {stats.teachers}, {t('reportCard.vacant')}: {stats.vacantPosts}
        </p>
        <div className="mt-4 h-64" dir="ltr" aria-hidden="true">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={staffData} accessibilityLayer={false}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#d4a135" radius={[6, 6, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard">
        <h2 className="text-lg font-bold text-primary-900 dark:text-gold-200">
          {t('reportCard.digitalTitle')}
        </h2>
        <p className="sr-only">
          {t('home.classrooms')}: {stats.classroomsGood}/{stats.classroomsTotal};{' '}
          {t('home.computers')}: {stats.computersFunctional}/{stats.computersAvailable}
        </p>
        <div className="mt-4 h-64" dir="ltr" aria-hidden="true">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={digitalClassroomData} accessibilityLayer={false}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Bar
                dataKey="secondary"
                name={t('reportCard.availableCount')}
                fill="#144f3a"
                radius={[6, 6, 0, 0]}
                isAnimationActive={false}
              />
              <Bar
                dataKey="primary"
                name={t('reportCard.functionalCount')}
                fill="#d4a135"
                radius={[6, 6, 0, 0]}
                isAnimationActive={false}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}
