import React, { useState } from 'react';
import {
  BookOpen,
  Menu,
  Moon,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink } from 'react-router-dom';
import { useSchoolData } from '../context/SchoolContext';
import { useTheme } from '../hooks/useTheme';
import { apiUrl } from '../lib/api';
import { pickLocalized } from '../lib/localize';

const NAV_ITEMS = [
  { to: '/', key: 'nav.home', end: true },
  { to: '/about', key: 'nav.about' },
  { to: '/report-card', key: 'nav.reportCard' },
  { to: '/facilities', key: 'nav.facilities' },
  { to: '/staff', key: 'nav.staff' },
  { to: '/programmes', key: 'nav.programmes' },
  { to: '/notices', key: 'nav.notices' },
  { to: '/events', key: 'nav.events' },
  { to: '/gallery', key: 'nav.gallery' },
  { to: '/admissions', key: 'nav.admissions' },
  { to: '/contact', key: 'nav.contact' },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { t, i18n } = useTranslation();
  const { school } = useSchoolData();
  const { dark, toggle } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  const currentLang = i18n.language as 'ur' | 'en' | 'kn';
  const schoolName = school
    ? pickLocalized(currentLang, school.nameEn, school.nameUr, school.nameKn)
    : t('brand.schoolName');

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main-content" className="skip-link">
        {t('nav.skipToContent')}
      </a>

      <header className="sticky top-0 z-40 border-b border-primary-800/15 bg-white/95 backdrop-blur dark:border-primary-700/30 dark:bg-surface-darkCard/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            to="/"
            className="flex min-w-0 items-center gap-3 rounded-lg focus-visible:outline-none"
          >
            {school?.logoUrl ? (
              <img
                src={apiUrl(school.logoUrl)}
                alt={school.shortName}
                className="h-11 w-11 shrink-0 rounded-xl border border-gold-400/50 object-cover"
              />
            ) : (
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-gold-400/60 bg-primary-700 text-gold-200 shadow-sm"
                aria-hidden="true"
              >
                <BookOpen className="h-6 w-6" />
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-primary-800 dark:text-gold-200 sm:text-base">
                {schoolName}
              </p>
              <p className="truncate text-xs text-gray-600 dark:text-gray-300">
                {t('brand.diseLabel')}: {school?.diseCode || '29140208808'} •{' '}
                {t('brand.wardLabel')} {school?.ward || '6'}
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            {/* Language switcher */}
            <div
              role="group"
              aria-label={t('nav.language')}
              className="flex items-center rounded-lg border border-gray-200 bg-surface-light p-0.5 dark:border-primary-700/50 dark:bg-surface-dark"
            >
              {(
                [
                  { code: 'ur', label: 'اردو' },
                  { code: 'en', label: 'EN' },
                  { code: 'kn', label: 'ಕನ್ನಡ' },
                ] as const
              ).map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => void i18n.changeLanguage(lang.code)}
                  aria-pressed={currentLang === lang.code}
                  data-testid={`lang-btn-${lang.code}`}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition sm:text-sm ${
                    currentLang === lang.code
                      ? 'bg-primary-700 text-white shadow-sm'
                      : 'text-gray-700 hover:bg-gray-200/60 dark:text-gray-200 dark:hover:bg-primary-800/40'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>

            {/* Dark mode toggle */}
            <button
              type="button"
              onClick={toggle}
              aria-label={t('nav.darkMode')}
              title={t('nav.darkMode')}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-100 dark:border-primary-700/50 dark:bg-surface-dark dark:text-gold-300 dark:hover:bg-primary-900"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <Link
              to="/admin"
              className="hidden items-center gap-1 rounded-lg border border-primary-700/30 px-2.5 py-1.5 text-xs font-semibold text-primary-800 hover:bg-primary-50 dark:border-gold-500/40 dark:text-gold-200 dark:hover:bg-primary-900/50 sm:inline-flex"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>{t('nav.admin')}</span>
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? t('nav.closeMenu') : t('nav.menu')}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-800 hover:bg-gray-100 dark:border-primary-700/50 dark:text-gray-100 dark:hover:bg-primary-900 lg:hidden"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Desktop nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden border-t border-neutral-800 bg-neutral-950 text-white lg:block"
        >
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-1 px-4 py-1.5 sm:px-6">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-1.5 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-gold-500 text-neutral-950 font-semibold shadow-sm'
                      : 'text-neutral-200 hover:-translate-y-0.5 hover:bg-neutral-800 hover:text-gold-300'
                  }`
                }
              >
                {t(item.key)}
              </NavLink>
            ))}
          </div>
        </nav>

        {/* Mobile nav drawer */}
        {menuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-gray-200 bg-white px-4 py-3 dark:border-primary-800 dark:bg-surface-darkCard lg:hidden"
          >
            <div className="grid grid-cols-2 gap-2">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-2 text-sm font-medium ${
                      isActive
                        ? 'bg-primary-700 text-white'
                        : 'bg-surface-light text-gray-800 hover:bg-primary-50 dark:bg-surface-dark dark:text-gray-100'
                    }`
                  }
                >
                  {t(item.key)}
                </NavLink>
              ))}
              <Link
                to="/admin"
                onClick={() => setMenuOpen(false)}
                className="col-span-2 flex items-center justify-center gap-2 rounded-lg border border-primary-700 px-3 py-2 text-sm font-semibold text-primary-800 dark:border-gold-400 dark:text-gold-200"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>{t('nav.admin')}</span>
              </Link>
            </div>
          </nav>
        )}
      </header>

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <footer className="mt-16 border-t border-gold-400/30 bg-primary-950 text-primary-100">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <div className="grid gap-8 md:grid-cols-3">
            <div>
                <div className="flex items-center gap-3">
                {school?.logoUrl ? (
                  <img
                    src={apiUrl(school.logoUrl)}
                    alt={school.shortName}
                    className="h-10 w-10 rounded-lg border border-gold-400/50 object-cover"
                  />
                ) : (
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-gold-400/50 bg-neutral-900 text-gold-300"
                    aria-hidden="true"
                  >
                    <BookOpen className="h-5 w-5" />
                  </div>
                )}
                <div>
                  <h2 className="text-base font-bold text-white">{schoolName}</h2>
                  <p className="text-xs text-gold-200">
                    {t('brand.diseLabel')}: {school?.diseCode || '29140208808'}
                  </p>
                </div>
              </div>
              <p className="mt-3 text-sm text-primary-200">{t('brand.deptRef')}</p>
              <p className="mt-2 inline-block rounded-md bg-primary-900 px-3 py-1 text-xs font-medium text-gold-200">
                {t('brand.communityNote')}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-gold-300">
                {t('nav.more')}
              </h3>
              <ul className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <li>
                  <Link to="/report-card" className="hover:text-gold-200 hover:underline">
                    {t('nav.reportCard')}
                  </Link>
                </li>
                <li>
                  <Link to="/facilities" className="hover:text-gold-200 hover:underline">
                    {t('nav.facilities')}
                  </Link>
                </li>
                <li>
                  <Link to="/notices" className="hover:text-gold-200 hover:underline">
                    {t('nav.notices')}
                  </Link>
                </li>
                <li>
                  <Link to="/events" className="hover:text-gold-200 hover:underline">
                    {t('nav.events')}
                  </Link>
                </li>
                <li>
                  <Link to="/admissions" className="hover:text-gold-200 hover:underline">
                    {t('nav.admissions')}
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-gold-200 hover:underline">
                    {t('nav.contact')}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-gold-300">
                {t('contact.title')}
              </h3>
              <p className="mt-3 text-sm text-primary-200">
                {school
                  ? pickLocalized(
                      currentLang,
                      school.addressEn,
                      school.addressUr,
                      school.addressKn,
                    )
                  : 'Azad Nagara, Ward No. 6, Davanagere, Karnataka'}
              </p>
              <p className="mt-2 text-sm">
                {t('about.fields.headMaster')}: {school?.headMaster || 'Syed Mujeebulla'}
              </p>
              {school?.headMasterPhone && (
                <p className="mt-1 text-sm text-gold-200" dir="ltr">
                  +91 {school.headMasterPhone}
                </p>
              )}
              <div className="mt-4 flex flex-wrap gap-4 text-xs text-primary-300">
                <Link to="/privacy" className="hover:text-white hover:underline">
                  {t('legal.privacyTitle')}
                </Link>
                <Link to="/terms" className="hover:text-white hover:underline">
                  {t('legal.termsTitle')}
                </Link>
                <Link to="/accessibility" className="hover:text-white hover:underline">
                  {t('legal.accessibilityTitle')}
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-primary-800 pt-5 text-center text-xs text-primary-300">
            <p>{t('common.sourceNote')}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
