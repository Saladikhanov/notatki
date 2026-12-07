export const locales = ['en', 'uk'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'en';

type LocaleInfo = { tag: string; label: string; prefix: '' | '/uk' };

export const localeInfo: Record<Locale, LocaleInfo> = {
  en: { tag: 'en', label: 'English', prefix: '' },
  uk: { tag: 'uk', label: 'Українська', prefix: '/uk' },
};

export function otherLocale(locale: Locale): Locale {
  return locale === 'en' ? 'uk' : 'en';
}
