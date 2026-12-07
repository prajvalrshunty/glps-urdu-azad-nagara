import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import kn from './locales/kn.json';
import ur from './locales/ur.json';

export type SupportedLang = 'ur' | 'en' | 'kn';
const STORAGE_KEY = 'glps_lang';

function detectInitialLang(): SupportedLang {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const qLang = params.get('lang');
    if (qLang === 'ur' || qLang === 'en' || qLang === 'kn') {
      localStorage.setItem(STORAGE_KEY, qLang);
      return qLang;
    }
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'ur' || saved === 'en' || saved === 'kn') {
      return saved;
    }
  }
  return 'ur';
}

export function applyDocumentDirection(lang: SupportedLang) {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
  }
}

const initialLang = detectInitialLang();
applyDocumentDirection(initialLang);

i18n.use(initReactI18next).init({
  resources: {
    ur: { translation: ur },
    en: { translation: en },
    kn: { translation: kn },
  },
  lng: initialLang,
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

i18n.on('languageChanged', (lng) => {
  const safe: SupportedLang = lng === 'en' || lng === 'kn' || lng === 'ur' ? lng : 'ur';
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, safe);
  }
  applyDocumentDirection(safe);
});

export default i18n;
