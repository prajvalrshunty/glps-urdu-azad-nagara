import React, { useEffect, useState } from 'react';
import { CheckCircle2, Info } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PlaceholderBadge } from '../components/Decorations';
import { SeoHead } from '../components/SeoHead';
import { ApiError, apiFetch } from '../lib/api';
import { pickLocalized } from '../lib/localize';
import type { PageContent } from '../types';

export default function AdmissionsPage() {
  const { t, i18n } = useTranslation();
  const [page, setPage] = useState<PageContent | null>(null);

  const [parentName, setParentName] = useState('');
  const [phone, setPhone] = useState('');
  const [childName, setChildName] = useState('');
  const [classSought, setClassSought] = useState('Class 1');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // honeypot

  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    apiFetch<{ page: PageContent }>('/api/v1/pages/admissions')
      .then((res) => setPage(res.page))
      .catch(() => null);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccess(false);

    if (parentName.trim().length < 2 || childName.trim().length < 2) {
      setErrorMsg('Please enter valid parent and child names.');
      return;
    }
    if (!/^[0-9+\-\s]{8,15}$/.test(phone.trim())) {
      setErrorMsg('Please enter a valid 10-digit phone number.');
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch('/api/v1/enquiries', {
        method: 'POST',
        body: JSON.stringify({
          parentName: parentName.trim(),
          phone: phone.trim(),
          childName: childName.trim(),
          classSought,
          message: message.trim(),
          website,
        }),
      });
      setSuccess(true);
      setParentName('');
      setPhone('');
      setChildName('');
      setMessage('');
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : t('common.error'));
    } finally {
      setSubmitting(false);
    }
  };

  const lang = i18n.language;

  return (
    <>
      <SeoHead title={t('admissions.title')} />
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <h1 className="text-3xl font-bold text-primary-900 dark:text-gold-200">
          {t('admissions.title')}
        </h1>

        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard">
            <h2 className="text-xl font-bold text-primary-900 dark:text-gold-200">
              {t('admissions.infoTitle')}
            </h2>
            {page?.isPlaceholder && (
              <div className="mt-2">
                <PlaceholderBadge text={t('common.placeholderBadge')} />
              </div>
            )}
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-gray-700 dark:text-gray-200">
              {page
                ? pickLocalized(lang, page.contentEn, page.contentUr, page.contentKn)
                : ''}
            </p>
            <div className="mt-6 flex items-start gap-2 rounded-xl bg-primary-50 p-4 text-xs text-primary-900 dark:bg-primary-900/40 dark:text-primary-100">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary-700 dark:text-gold-300" />
              <p>{t('admissions.privacyNote')}</p>
            </div>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard">
            <h2 className="text-xl font-bold text-primary-900 dark:text-gold-200">
              {t('admissions.formTitle')}
            </h2>

            {success && (
              <div
                role="status"
                className="mt-4 flex items-center gap-2 rounded-xl bg-primary-50 p-4 text-sm font-medium text-primary-900 dark:bg-primary-900/60 dark:text-primary-100"
              >
                <CheckCircle2 className="h-5 w-5 shrink-0 text-primary-600" />
                <span>{t('admissions.success')}</span>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-800 dark:bg-red-950/60 dark:text-red-200"
              >
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              {/* Honeypot */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="enquiry-website">Website</label>
                <input
                  id="enquiry-website"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="parentName" className="block text-sm font-semibold">
                  {t('admissions.parentName')} *
                </label>
                <input
                  id="parentName"
                  required
                  minLength={2}
                  maxLength={120}
                  value={parentName}
                  onChange={(e) => setParentName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm dark:border-primary-700 dark:bg-surface-dark"
                />
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-semibold">
                  {t('admissions.phone')} *
                </label>
                <input
                  id="phone"
                  type="tel"
                  required
                  dir="ltr"
                  placeholder="9900000000"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm dark:border-primary-700 dark:bg-surface-dark"
                />
              </div>

              <div>
                <label htmlFor="childName" className="block text-sm font-semibold">
                  {t('admissions.childName')} *
                </label>
                <input
                  id="childName"
                  required
                  minLength={2}
                  maxLength={120}
                  value={childName}
                  onChange={(e) => setChildName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm dark:border-primary-700 dark:bg-surface-dark"
                />
              </div>

              <div>
                <label htmlFor="classSought" className="block text-sm font-semibold">
                  {t('admissions.classSought')} *
                </label>
                <select
                  id="classSought"
                  value={classSought}
                  onChange={(e) => setClassSought(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm dark:border-primary-700 dark:bg-surface-dark"
                >
                  <option value="Class 1">Class 1</option>
                  <option value="Class 2">Class 2</option>
                  <option value="Class 3">Class 3</option>
                  <option value="Class 4">Class 4</option>
                  <option value="Class 5">Class 5</option>
                </select>
              </div>

              <div>
                <label htmlFor="enquiryMessage" className="block text-sm font-semibold">
                  {t('admissions.message')}
                </label>
                <textarea
                  id="enquiryMessage"
                  rows={3}
                  maxLength={1000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm dark:border-primary-700 dark:bg-surface-dark"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-primary-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-primary-800 disabled:opacity-60"
              >
                {submitting ? t('common.loading') : t('admissions.submit')}
              </button>
            </form>
          </section>
        </div>
      </div>
    </>
  );
}
