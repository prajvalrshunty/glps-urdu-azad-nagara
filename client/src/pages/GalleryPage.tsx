import { useEffect, useState } from 'react';
import { Images, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { SeoHead } from '../components/SeoHead';
import { apiFetch, apiUrl } from '../lib/api';
import { formatDateLocalized, pickLocalized } from '../lib/localize';
import type { GalleryAlbum, GalleryImage } from '../types';

export default function GalleryPage() {
  const { t, i18n } = useTranslation();
  const [albums, setAlbums] = useState<GalleryAlbum[]>([]);
  const [loading, setLoading] = useState(true);
  const [lightboxImg, setLightboxImg] = useState<GalleryImage | null>(null);

  useEffect(() => {
    apiFetch<{ items: GalleryAlbum[] }>('/api/v1/gallery')
      .then((res) => setAlbums(res.items))
      .catch(() => setAlbums([]))
      .finally(() => setLoading(false));
  }, []);

  const lang = i18n.language;

  return (
    <>
      <SeoHead title={t('gallery.title')} />
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <h1 className="text-3xl font-bold text-primary-900 dark:text-gold-200">
          {t('gallery.title')}
        </h1>
        <p className="mt-2 text-gray-600 dark:text-gray-300">{t('gallery.subtitle')}</p>

        {loading ? (
          <p className="mt-8">{t('common.loading')}</p>
        ) : albums.length === 0 ? (
          <div className="mt-8 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-gold-400/70 bg-white p-10 text-center dark:bg-surface-darkCard">
            <Images className="h-10 w-10 text-gold-500" aria-hidden="true" />
            <p className="max-w-md text-sm text-gray-600 dark:text-gray-300">
              {t('gallery.empty')}
            </p>
          </div>
        ) : (
          <div className="mt-8 space-y-10">
            {albums.map((album) => (
              <section
                key={album.id}
                className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    {pickLocalized(lang, album.titleEn, album.titleUr, album.titleKn)}
                  </h2>
                  {album.eventDate && (
                    <span className="text-xs text-gray-500">
                      {formatDateLocalized(album.eventDate, lang)}
                    </span>
                  )}
                </div>
                {album.descriptionEn && (
                  <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                    {pickLocalized(
                      lang,
                      album.descriptionEn,
                      album.descriptionUr,
                      album.descriptionKn,
                    )}
                  </p>
                )}

                <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                  {album.images.map((img) => (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => setLightboxImg(img)}
                      className="card-hover group overflow-hidden rounded-xl border border-gray-200 bg-surface-light text-start dark:border-primary-800/40 dark:bg-surface-dark"
                    >
                      <img
                        src={apiUrl(img.thumbnailUrl || img.url)}
                        alt={img.altText}
                        loading="lazy"
                        className="aspect-[4/3] w-full object-cover transition group-hover:scale-105"
                      />
                      {img.captionEn && (
                        <p className="truncate p-2 text-xs text-gray-700 dark:text-gray-200">
                          {pickLocalized(lang, img.captionEn, img.captionUr, img.captionKn)}
                        </p>
                      )}
                    </button>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      {lightboxImg && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxImg.altText}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setLightboxImg(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl bg-white p-3 dark:bg-surface-darkCard"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxImg(null)}
              aria-label="Close"
              className="absolute end-4 top-4 rounded-full bg-black/70 p-2 text-white hover:bg-black"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={apiUrl(lightboxImg.url)}
              alt={lightboxImg.altText}
              className="max-h-[75vh] w-auto rounded-xl object-contain"
            />
            {lightboxImg.captionEn && (
              <p className="mt-2 px-2 text-sm text-gray-700 dark:text-gray-200">
                {pickLocalized(
                  lang,
                  lightboxImg.captionEn,
                  lightboxImg.captionUr,
                  lightboxImg.captionKn,
                )}
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
