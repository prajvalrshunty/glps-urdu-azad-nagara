import { useEffect, useState } from 'react';
import {
  BookOpen,
  Building2,
  Calendar,
  Computer,
  Droplets,
  GraduationCap,
  MapPin,
  Megaphone,
  MonitorPlay,
  Phone,
  ShieldCheck,
  Users,
  Utensils,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { GeometricDivider, PlaceholderBadge } from '../components/Decorations';
import { SeoHead } from '../components/SeoHead';
import { useSchoolData } from '../context/SchoolContext';
import { apiFetch } from '../lib/api';
import { formatDateLocalized, pickLocalized } from '../lib/localize';
import type { Notice, SchoolEvent } from '../types';

export default function HomePage() {
  const { t, i18n } = useTranslation();
  const { school, stats, loading } = useSchoolData();
  const [notices, setNotices] = useState<Notice[]>([]);
  const [events, setEvents] = useState<SchoolEvent[]>([]);

  useEffect(() => {
    apiFetch<{ items: Notice[] }>('/api/v1/notices?page=1&pageSize=3')
      .then((res) => setNotices(res.items))
      .catch(() => setNotices([]));

    apiFetch<{ items: SchoolEvent[] }>('/api/v1/events?filter=upcoming')
      .then((res) => setEvents(res.items.slice(0, 3)))
      .catch(() => setEvents([]));
  }, []);

  const lang = i18n.language;
  const tagline = school
    ? pickLocalized(lang, school.taglineEn, school.taglineUr, school.taglineKn)
    : '';
  const address = school
    ? pickLocalized(lang, school.addressEn, school.addressUr, school.addressKn)
    : '';

  const keyNumbers = [
    {
      label: t('home.students'),
      value: stats?.total ?? 253,
      icon: GraduationCap,
      accent: 'text-primary-700 dark:text-gold-300',
    },
    {
      label: t('home.teachers'),
      value: stats?.teachers ?? 10,
      icon: Users,
      accent: 'text-primary-700 dark:text-gold-300',
    },
    {
      label: t('home.classrooms'),
      value: stats?.classroomsTotal ?? 14,
      icon: Building2,
      accent: 'text-primary-700 dark:text-gold-300',
    },
    {
      label: t('home.libraryBooks'),
      value: stats?.books ?? 1868,
      icon: BookOpen,
      accent: 'text-primary-700 dark:text-gold-300',
    },
    {
      label: t('home.computers'),
      value: stats?.computersAvailable ?? 20,
      icon: Computer,
      accent: 'text-primary-700 dark:text-gold-300',
    },
  ];

  const highlights = [
    {
      title: t('facilities.items.smartClass'),
      ok: Boolean(stats?.smartClassroom && stats?.projectorTv),
      detail: stats?.internet ? t('facilities.items.internet') : '',
      icon: MonitorPlay,
    },
    {
      title: t('facilities.items.mdm'),
      ok: Boolean(stats?.midDayMeal && stats?.kitchenShed),
      detail: stats?.cookAvailable ? t('common.available') : '',
      icon: Utensils,
    },
    {
      title: t('facilities.items.library'),
      ok: Boolean(stats?.library),
      detail: stats ? `${stats.books.toLocaleString('en-IN')}` : '1,868',
      icon: BookOpen,
    },
    {
      title: t('facilities.items.water'),
      ok: Boolean(stats?.regularAvailability),
      detail: stats?.drinkingWaterSource || 'Borewell',
      icon: Droplets,
    },
  ];

  const hasMap = school?.mapLat != null && school?.mapLng != null;

  return (
    <>
      <SeoHead
        title={t('nav.home')}
        includeSchoolSchema
        description="GLPS (URDU) - AZAD NAGARA, W.NO 6, Davanagere (North) Block, Davanagere South Constituency, Karnataka. View school report card, facilities, notices, and admission enquiries."
      />

      {/* Hero Section */}
      <section className="geometric-motif relative overflow-hidden bg-gradient-to-br from-neutral-950 via-neutral-900 to-black text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/50 bg-primary-950/60 px-3.5 py-1 text-xs font-semibold text-gold-200">
              <ShieldCheck className="h-4 w-4 text-gold-400" />
              {t('home.heroBadge')}
            </span>

            <h1 className="mt-4 text-2xl font-bold leading-snug text-white sm:text-4xl">
              {school
                ? pickLocalized(lang, school.nameEn, school.nameUr, school.nameKn)
                : 'GLPS (URDU) - AZAD NAGARA, W.NO 6'}
            </h1>
            <p
              className="mt-2 text-lg font-semibold text-gold-200 sm:text-xl"
              dir={lang === 'ur' ? 'ltr' : 'rtl'}
            >
              {lang === 'ur'
                ? school?.nameEn || 'GLPS (URDU) - AZAD NAGARA, W.NO 6'
                : school?.nameUr || 'گورنمنٹ لوئر پرائمری اسکول (اردو) – آزاد نگر، وارڈ نمبر 6'}
            </p>

            <div className="mt-4 flex flex-wrap gap-2 text-xs sm:text-sm">
              <span className="rounded-lg bg-white/10 px-3 py-1 font-medium text-primary-50">
                {t('brand.diseLabel')}: {school?.diseCode || '29140208808'}
              </span>
              <span className="rounded-lg bg-white/10 px-3 py-1 font-medium text-primary-50">
                {t('brand.wardLabel')} {school?.ward || '6'} • {school?.city || 'Davanagere'}
              </span>
              <span className="rounded-lg bg-white/10 px-3 py-1 font-medium text-primary-50">
                {school?.constituency || 'Davanagere South'}
              </span>
            </div>

            {tagline && (
              <p className="mt-4 text-base text-primary-100">{tagline}</p>
            )}

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/report-card"
                className="btn-hover inline-flex items-center gap-2 rounded-xl bg-gold-400 px-5 py-3 text-sm font-bold text-neutral-950 shadow-md hover:bg-gold-300"
              >
                {t('home.exploreReportCard')}
              </Link>
              <Link
                to="/admissions"
                className="btn-hover inline-flex items-center gap-2 rounded-xl border border-gold-300/60 bg-black/50 px-5 py-3 text-sm font-semibold text-white hover:border-gold-300 hover:bg-neutral-900"
              >
                {t('home.admissionEnquiry')}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Key Number Strip */}
      <section aria-label="School key statistics" className="mx-auto -mt-6 max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {keyNumbers.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="card-hover group rounded-2xl border border-neutral-200 bg-white p-4 shadow-md dark:border-neutral-800 dark:bg-surface-darkCard"
              >
                <div className="flex items-center justify-between">
                  <Icon
                    className={`h-6 w-6 transition-transform duration-200 group-hover:scale-110 group-hover:text-gold-500 ${item.accent}`}
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-3 text-2xl font-extrabold text-neutral-900 transition-colors group-hover:text-gold-700 dark:text-white dark:group-hover:text-gold-300 sm:text-3xl">
                  {loading ? '—' : <AnimatedCounter value={item.value} />}
                </p>
                <p className="mt-1 text-xs font-medium text-gray-600 dark:text-gray-300 sm:text-sm">
                  {item.label}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <GeometricDivider />

        {/* Notices & Upcoming Events */}
        <div className="grid gap-8 lg:grid-cols-2">
          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-xl font-bold text-primary-900 dark:text-gold-200">
                <Megaphone className="h-5 w-5 text-gold-500" aria-hidden="true" />
                {t('home.latestNotices')}
              </h2>
              <Link
                to="/notices"
                className="text-sm font-semibold text-primary-700 hover:underline dark:text-gold-300"
              >
                {t('common.viewAll')}
              </Link>
            </div>
            <div className="mt-4 space-y-3">
              {notices.length === 0 ? (
                <p className="rounded-xl bg-surface-light p-4 text-sm text-gray-600 dark:bg-surface-dark dark:text-gray-300">
                  {t('home.noNotices')}
                </p>
              ) : (
                notices.map((n) => (
                  <Link
                    key={n.id}
                    to={`/notices/${n.id}`}
                    className="card-hover group block rounded-xl border border-gray-100 bg-surface-light p-4 dark:border-primary-800/30 dark:bg-surface-dark"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-gray-500 dark:text-gray-400">
                      <span className="rounded bg-neutral-900 px-2 py-0.5 font-semibold text-gold-200 dark:bg-neutral-800">
                        {n.category}
                      </span>
                      <span>
                        {n.publishedAt ? formatDateLocalized(n.publishedAt, lang) : ''}
                      </span>
                    </div>
                    <h3 className="mt-2 font-semibold text-gray-900 transition-colors group-hover:text-gold-700 dark:text-white dark:group-hover:text-gold-300">
                      {pickLocalized(lang, n.titleEn, n.titleUr, n.titleKn)}
                    </h3>
                  </Link>
                ))
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-xl font-bold text-primary-900 dark:text-gold-200">
                <Calendar className="h-5 w-5 text-gold-500" aria-hidden="true" />
                {t('home.upcomingEvents')}
              </h2>
              <Link
                to="/events"
                className="text-sm font-semibold text-primary-700 hover:underline dark:text-gold-300"
              >
                {t('common.viewAll')}
              </Link>
            </div>
            <div className="mt-4 space-y-3">
              {events.length === 0 ? (
                <p className="rounded-xl bg-surface-light p-4 text-sm text-gray-600 dark:bg-surface-dark dark:text-gray-300">
                  {t('home.noEvents')}
                </p>
              ) : (
                events.map((ev) => (
                  <div
                    key={ev.id}
                    className="rounded-xl border border-gray-100 bg-surface-light p-4 dark:border-primary-800/30 dark:bg-surface-dark"
                  >
                    <p className="text-xs font-semibold text-gold-700 dark:text-gold-300">
                      {formatDateLocalized(ev.startDate, lang)}
                    </p>
                    <h3 className="mt-1 font-semibold text-gray-900 dark:text-white">
                      {pickLocalized(lang, ev.titleEn, ev.titleUr, ev.titleKn)}
                    </h3>
                    {ev.locationEn && (
                      <p className="mt-1 text-xs text-gray-600 dark:text-gray-300">
                        {pickLocalized(lang, ev.locationEn, ev.locationUr, ev.locationKn)}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        {/* Facilities Highlights */}
        <section className="mt-10">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-primary-900 dark:text-gold-200 sm:text-2xl">
              {t('home.facilitiesTitle')}
            </h2>
            <Link
              to="/facilities"
              className="text-sm font-semibold text-primary-700 hover:underline dark:text-gold-300"
            >
              {t('common.viewAll')}
            </Link>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {highlights.map((h) => {
              const Icon = h.icon;
              return (
                <div
                  key={h.title}
                  className="card-hover group rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-neutral-100 text-neutral-900 transition-colors duration-200 group-hover:bg-neutral-900 group-hover:text-gold-300 dark:bg-neutral-800 dark:text-gold-300 dark:group-hover:bg-gold-400 dark:group-hover:text-neutral-950">
                    <Icon className="h-5 w-5 transition-transform duration-200 group-hover:scale-110" aria-hidden="true" />
                  </div>
                  <h3 className="mt-3 font-semibold text-gray-900 dark:text-white">
                    {h.title}
                  </h3>
                  <p className="mt-1 text-sm text-primary-700 dark:text-gold-300">
                    {h.ok ? t('common.available') : t('common.notAvailable')}
                    {h.detail ? ` • ${h.detail}` : ''}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Quick Contact & Map */}
        <section className="mt-10 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard">
            <h2 className="text-xl font-bold text-primary-900 dark:text-gold-200">
              {t('home.quickContact')}
            </h2>
            <div className="mt-4 space-y-3 text-sm text-gray-700 dark:text-gray-200">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-primary-700 dark:text-gold-400" />
                <span>{address || 'Azad Nagara, Ward No. 6, Davanagere, Karnataka'}</span>
              </p>
              <p className="flex items-center gap-2">
                <Users className="h-5 w-5 shrink-0 text-primary-700 dark:text-gold-400" />
                <span>
                  {t('about.fields.headMaster')}: {school?.headMaster || 'Syed Mujeebulla'}
                </span>
              </p>
              {school?.headMasterPhone ? (
                <p className="flex items-center gap-2">
                  <Phone className="h-5 w-5 shrink-0 text-primary-700 dark:text-gold-400" />
                  <a
                    href={`tel:+91${school.headMasterPhone}`}
                    className="font-semibold text-primary-700 hover:underline dark:text-gold-300"
                    dir="ltr"
                  >
                    +91 {school.headMasterPhone}
                  </a>
                </p>
              ) : (
                <p className="text-xs text-gray-500">{t('contact.hmPhoneHidden')}</p>
              )}
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                to="/contact"
                className="btn-hover rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-black hover:text-gold-200 dark:bg-gold-400 dark:text-neutral-950 dark:hover:bg-gold-300"
              >
                {t('nav.contact')}
              </Link>
              <Link
                to="/admissions"
                className="btn-hover rounded-xl border border-neutral-800 px-4 py-2.5 text-sm font-semibold text-neutral-900 hover:bg-neutral-900 hover:text-white dark:border-gold-400 dark:text-gold-200 dark:hover:bg-gold-400 dark:hover:text-neutral-950"
              >
                {t('nav.admissions')}
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard">
            <h2 className="text-xl font-bold text-primary-900 dark:text-gold-200">
              {t('home.locationTitle')}
            </h2>
            {hasMap ? (
              <iframe
                title="School Location Map"
                className="mt-4 h-56 w-full rounded-xl border border-gray-200 dark:border-primary-800"
                loading="lazy"
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${Number(school!.mapLng) - 0.01},${Number(school!.mapLat) - 0.01},${Number(school!.mapLng) + 0.01},${Number(school!.mapLat) + 0.01}&layer=mapnik&marker=${school!.mapLat},${school!.mapLng}`}
              />
            ) : (
              <div className="mt-4 flex h-56 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-gold-400/70 bg-surface-light p-6 text-center dark:bg-surface-dark">
                <MapPin className="h-8 w-8 text-gold-500" aria-hidden="true" />
                <p className="max-w-md text-sm text-gray-600 dark:text-gray-300">
                  {t('home.mapPlaceholder')}
                </p>
                <PlaceholderBadge text={t('common.placeholderBadge')} />
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
