import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';
import { useSchoolData } from '../context/SchoolContext';
import { apiUrl } from '../lib/api';

interface SeoHeadProps {
  title: string;
  description?: string;
  includeSchoolSchema?: boolean;
  noIndex?: boolean;
}

export function SeoHead({
  title,
  description,
  includeSchoolSchema = false,
  noIndex = false,
}: SeoHeadProps) {
  const { i18n } = useTranslation();
  const { school } = useSchoolData();
  const location = useLocation();
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const canonicalUrl = `${origin}${location.pathname}`;
  const ogImage = apiUrl('/api/v1/og-image.svg');

  const fullTitle = `${title} | ${school?.shortName || 'GLPS Urdu Azad Nagara'}`;
  const desc =
    description ||
    'GLPS (URDU) - AZAD NAGARA, W.NO 6, Davanagere (North) Block, Davanagere South Constituency, Karnataka. DISE Code 29140208808.';

  const schoolJsonLd =
    includeSchoolSchema && school
      ? {
          '@context': 'https://schema.org',
          '@type': 'School',
          name: school.nameEn,
          alternateName: [school.nameUr, school.nameKn, school.shortName],
          identifier: {
            '@type': 'PropertyValue',
            name: 'DISE Code',
            value: school.diseCode,
          },
          address: {
            '@type': 'PostalAddress',
            streetAddress: school.addressEn || `Azad Nagara, Ward No. ${school.ward}`,
            addressLocality: school.city,
            addressRegion: school.state,
            addressCountry: school.country,
          },
          ...(school.headMasterPhone ? { telephone: `+91-${school.headMasterPhone}` } : {}),
          url: canonicalUrl,
        }
      : null;

  return (
    <Helmet>
      <html lang={i18n.language} dir={i18n.language === 'ur' ? 'rtl' : 'ltr'} />
      <title>{fullTitle}</title>
      <meta name="description" content={desc} />
      {noIndex ? (
        <meta name="robots" content="noindex, nofollow" />
      ) : (
        <>
          <link rel="canonical" href={canonicalUrl} />
          <link rel="alternate" hrefLang="ur" href={`${canonicalUrl}?lang=ur`} />
          <link rel="alternate" hrefLang="en" href={`${canonicalUrl}?lang=en`} />
          <link rel="alternate" hrefLang="kn" href={`${canonicalUrl}?lang=kn`} />
          <link rel="alternate" hrefLang="x-default" href={canonicalUrl} />
        </>
      )}
      <meta property="og:type" content="website" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={desc} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:image" content={ogImage} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={desc} />
      {schoolJsonLd && (
        <script type="application/ld+json">{JSON.stringify(schoolJsonLd)}</script>
      )}
    </Helmet>
  );
}
