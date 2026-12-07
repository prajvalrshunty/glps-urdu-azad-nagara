import type { SupportedLang } from '../i18n';

export function pickLocalized(
  lang: string,
  en?: string | null,
  ur?: string | null,
  kn?: string | null,
): string {
  const l = lang as SupportedLang;
  if (l === 'ur' && ur && ur.trim()) return ur;
  if (l === 'kn' && kn && kn.trim()) return kn;
  return en || ur || kn || '';
}

export function formatDateLocalized(dateInput: string | Date, lang: string): string {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return String(dateInput);
  const locale = lang === 'ur' ? 'ur-PK' : lang === 'kn' ? 'kn-IN' : 'en-IN';
  try {
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}
