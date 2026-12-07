import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead';
import { useSchoolData } from '../context/SchoolContext';

export function PrivacyPage() {
  const { t } = useTranslation();
  const { settings } = useSchoolData();
  const retention = settings?.retentionMonths ?? 12;

  return (
    <>
      <SeoHead title={t('legal.privacyTitle')} />
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <h1 className="text-3xl font-bold text-primary-900 dark:text-gold-200">
          {t('legal.privacyTitle')}
        </h1>
        <div className="mt-6 space-y-4 rounded-2xl border border-gray-200 bg-white p-6 text-sm leading-relaxed text-gray-700 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard dark:text-gray-200">
          <p>
            This community website for GLPS (URDU) - AZAD NAGARA, W.NO 6 (DISE Code: 29140208808)
            is designed to protect children&apos;s privacy and minimize personal data collection.
          </p>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            1. Children&apos;s Data Protection
          </h2>
          <p>
            No student names, Aadhaar numbers, caste details, or unconsented photographs of children
            are published on this website. Only aggregate survey statistics are displayed publicly.
          </p>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            2. Admission Enquiry &amp; Contact Forms
          </h2>
          <p>
            When parents or community members submit an admission enquiry or contact form, we store
            only the provided name, phone number, optional email, child&apos;s first/display name,
            class sought, and message so the Head Master and school office can respond.
          </p>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            3. Retention &amp; Deletion
          </h2>
          <p>
            Submitted enquiries and contact messages are retained for a default period of{' '}
            <strong>{retention} months</strong> and can be purged by the school administrator from
            the Admin Panel.
          </p>
        </div>
      </div>
    </>
  );
}

export function TermsPage() {
  const { t } = useTranslation();
  return (
    <>
      <SeoHead title={t('legal.termsTitle')} />
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <h1 className="text-3xl font-bold text-primary-900 dark:text-gold-200">
          {t('legal.termsTitle')}
        </h1>
        <div className="mt-6 space-y-4 rounded-2xl border border-gray-200 bg-white p-6 text-sm leading-relaxed text-gray-700 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard dark:text-gray-200">
          <p>
            This is a school community website providing public information, survey report card
            figures, notices, and enquiry tools for parents, students, and local officials.
          </p>
          <p>
            School statistics are sourced from the Davanagere South Constituency Government School
            Survey 2025-26 and maintained by authorized school staff.
          </p>
          <p>
            Submitting an admission enquiry does not constitute automatic enrolment; parents must
            complete official admission formalities at the school office.
          </p>
        </div>
      </div>
    </>
  );
}

export function AccessibilityPage() {
  const { t } = useTranslation();
  return (
    <>
      <SeoHead title={t('legal.accessibilityTitle')} />
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <h1 className="text-3xl font-bold text-primary-900 dark:text-gold-200">
          {t('legal.accessibilityTitle')}
        </h1>
        <div className="mt-6 space-y-4 rounded-2xl border border-gray-200 bg-white p-6 text-sm leading-relaxed text-gray-700 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard dark:text-gray-200">
          <p>
            We strive to meet WCAG 2.1 Level AA accessibility standards across Urdu (RTL), English,
            and Kannada interfaces.
          </p>
          <ul className="list-disc space-y-1 ps-5">
            <li>Full keyboard navigation with visible focus indicators and a skip-to-content link.</li>
            <li>Minimum 16px readable body typography and high-contrast light/dark themes.</li>
            <li>Descriptive alternative text on uploaded images and semantic landmarks.</li>
            <li>Respect for user reduced-motion preferences.</li>
          </ul>
        </div>
      </div>
    </>
  );
}

export function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <>
      <SeoHead title={t('legal.notFoundTitle')} noIndex />
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <p className="text-5xl font-extrabold text-primary-700 dark:text-gold-300">404</p>
        <h1 className="mt-4 text-2xl font-bold text-gray-900 dark:text-white">
          {t('legal.notFoundTitle')}
        </h1>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
          {t('legal.notFoundBody')}
        </p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-xl bg-primary-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-800"
        >
          {t('legal.backHome')}
        </Link>
      </div>
    </>
  );
}
