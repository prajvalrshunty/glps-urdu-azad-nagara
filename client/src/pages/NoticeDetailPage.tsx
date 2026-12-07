import { useEffect, useState } from 'react';
import { ArrowLeft, Download } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead';
import { apiFetch, apiUrl } from '../lib/api';
import { formatDateLocalized, pickLocalized } from '../lib/localize';
import type { Notice } from '../types';

export default function NoticeDetailPage() {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const [notice, setNotice] = useState<Notice | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setLoading(true);
    apiFetch<{ notice: Notice }>(`/api/v1/notices/${id}`)
      .then((res) => setNotice(res.notice))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  const lang = i18n.language;

  if (loading) {
    return <div className="mx-auto max-w-4xl px-4 py-12">{t('common.loading')}</div>;
  }

  if (notFound || !notice) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center">
        <h1 className="text-2xl font-bold">{t('legal.notFoundTitle')}</h1>
        <Link to="/notices" className="mt-4 inline-block text-primary-700 underline">
          {t('common.back')}
        </Link>
      </div>
    );
  }

  const title = pickLocalized(lang, notice.titleEn, notice.titleUr, notice.titleKn);
  const body = pickLocalized(lang, notice.bodyEn, notice.bodyUr, notice.bodyKn);

  return (
    <>
      <SeoHead title={title} />
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <Link
          to="/notices"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-700 hover:underline dark:text-gold-300"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t('notices.title')}
        </Link>

        <article className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard sm:p-8">
          <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
            <span className="rounded bg-primary-100 px-2.5 py-0.5 font-semibold text-primary-800 dark:bg-primary-900 dark:text-gold-200">
              {notice.category}
            </span>
            {notice.publishedAt && (
              <span>{formatDateLocalized(notice.publishedAt, lang)}</span>
            )}
          </div>

          <h1 className="mt-3 text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
            {title}
          </h1>

          <div
            className="prose mt-6 max-w-none whitespace-pre-line text-gray-800 dark:text-gray-200"
            dangerouslySetInnerHTML={{ __html: body }}
          />

          {notice.attachmentUrl && (
            <div className="mt-8 border-t border-gray-100 pt-5 dark:border-primary-800/40">
              <a
                href={apiUrl(notice.attachmentUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-primary-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-800"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                {notice.attachmentName || t('notices.attachment')}
              </a>
            </div>
          )}
        </article>
      </div>
    </>
  );
}
