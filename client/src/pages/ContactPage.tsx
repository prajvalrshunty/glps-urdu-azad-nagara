import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PlaceholderBadge } from '../components/Decorations';
import { SeoHead } from '../components/SeoHead';
import { useSchoolData } from '../context/SchoolContext';
import { ApiError, apiFetch } from '../lib/api';
import { pickLocalized } from '../lib/localize';

export default function ContactPage() {
  const { t, i18n } = useTranslation();
  const { school, settings } = useSchoolData();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // honeypot

  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const lang = i18n.language;
  const address = school
    ? pickLocalized(lang, school.addressEn, school.addressUr, school.addressKn)
    : 'Azad Nagara, Ward No. 6, Davanagere, Karnataka';

  const hasMap = school?.mapLat != null && school?.mapLng != null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccess(false);
    setSubmitting(true);
    try {
      await apiFetch('/api/v1/contact', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
          website,
        }),
      });
      setSuccess(true);
      setName('');
      setPhone('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : t('common.error'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead title={t('contact.title')} />
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <h1 className="text-3xl font-bold text-primary-900 dark:text-gold-200">
          {t('contact.title')}
        </h1>

        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <div className="space-y-6">
            <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard">
              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-primary-700 dark:text-gold-400" />
                  <div>
                    <h2 className="font-bold text-gray-900 dark:text-white">
                      {t('contact.address')}
                    </h2>
                    <p className="mt-1 text-gray-600 dark:text-gray-300">{address}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-primary-700 dark:text-gold-400" />
                  <div>
                    <h2 className="font-bold text-gray-900 dark:text-white">
                      {t('contact.hmPhone')}
                    </h2>
                    <p className="mt-1 text-gray-600 dark:text-gray-300">
                      {school?.headMaster || 'Syed Mujeebulla'} —{' '}
                      {school?.headMasterPhone ? (
                        <a
                          href={`tel:+91${school.headMasterPhone}`}
                          className="font-semibold text-primary-700 hover:underline dark:text-gold-300"
                          dir="ltr"
                        >
                          +91 {school.headMasterPhone}
                        </a>
                      ) : (
                        <span>{t('contact.hmPhoneHidden')}</span>
                      )}
                    </p>
                  </div>
                </div>

                {settings?.contactEmail && (
                  <div className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-5 w-5 shrink-0 text-primary-700 dark:text-gold-400" />
                    <div>
                      <h2 className="font-bold text-gray-900 dark:text-white">
                        {t('contact.email')}
                      </h2>
                      <a
                        href={`mailto:${settings.contactEmail}`}
                        className="mt-1 text-primary-700 hover:underline dark:text-gold-300"
                      >
                        {settings.contactEmail}
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </section>

            <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard">
              <h2 className="text-lg font-bold text-primary-900 dark:text-gold-200">
                {t('home.locationTitle')}
              </h2>
              {hasMap ? (
                <iframe
                  title="School Location Map"
                  className="mt-3 h-64 w-full rounded-xl border border-gray-200 dark:border-primary-800"
                  loading="lazy"
                  src={`https://www.openstreetmap.org/export/embed.html?bbox=${Number(school!.mapLng) - 0.01},${Number(school!.mapLat) - 0.01},${Number(school!.mapLng) + 0.01},${Number(school!.mapLat) + 0.01}&layer=mapnik&marker=${school!.mapLat},${school!.mapLng}`}
                />
              ) : (
                <div className="mt-3 flex h-56 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-gold-400/70 bg-surface-light p-6 text-center dark:bg-surface-dark">
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    {t('home.mapPlaceholder')}
                  </p>
                  <PlaceholderBadge text={t('common.placeholderBadge')} />
                </div>
              )}
            </section>
          </div>

          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard">
            <h2 className="text-xl font-bold text-primary-900 dark:text-gold-200">
              {t('contact.formTitle')}
            </h2>

            {success && (
              <div
                role="status"
                className="mt-4 flex items-center gap-2 rounded-xl bg-primary-50 p-4 text-sm font-medium text-primary-900 dark:bg-primary-900/60 dark:text-primary-100"
              >
                <CheckCircle2 className="h-5 w-5 shrink-0 text-primary-600" />
                <span>{t('contact.success')}</span>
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
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="contactName" className="block text-sm font-semibold">
                  {t('contact.name')} *
                </label>
                <input
                  id="contactName"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm dark:border-primary-700 dark:bg-surface-dark"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="contactPhone" className="block text-sm font-semibold">
                    {t('contact.phone')}
                  </label>
                  <input
                    id="contactPhone"
                    type="tel"
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm dark:border-primary-700 dark:bg-surface-dark"
                  />
                </div>
                <div>
                  <label htmlFor="contactEmail" className="block text-sm font-semibold">
                    {t('contact.email')}
                  </label>
                  <input
                    id="contactEmail"
                    type="email"
                    dir="ltr"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm dark:border-primary-700 dark:bg-surface-dark"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contactSubject" className="block text-sm font-semibold">
                  {t('contact.subject')} *
                </label>
                <input
                  id="contactSubject"
                  required
                  minLength={3}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm dark:border-primary-700 dark:bg-surface-dark"
                />
              </div>

              <div>
                <label htmlFor="contactMessage" className="block text-sm font-semibold">
                  {t('contact.message')} *
                </label>
                <textarea
                  id="contactMessage"
                  rows={4}
                  required
                  minLength={10}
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
                {submitting ? t('common.loading') : t('contact.submit')}
              </button>
            </form>
          </section>
        </div>
      </div>
    </>
  );
}
