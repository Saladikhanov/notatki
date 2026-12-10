import type { Locale } from './locales.ts';
import { localeInfo, otherLocale } from './locales.ts';
import type { PageKey, RouteTable } from './routes.ts';
import { alternateFor, pathFor, routes } from './routes.ts';
import type { UiKey } from './ui.ts';
import { ui } from './ui.ts';

export function t(locale: Locale, key: UiKey): string {
  return ui[locale][key];
}

// Finds the locale from a URL path. Ukrainian paths start with /uk/.
export function localeFromPath(pathname: string): Locale {
  return pathname === '/uk' || pathname.startsWith('/uk/') ? 'uk' : 'en';
}

export function localizedPath(key: PageKey, locale: Locale, table: RouteTable = routes): string {
  const path = pathFor(key, locale, table);
  if (!path) throw new Error(`No ${locale} path for page "${key}"`);
  return path;
}

export type SwitcherState =
  | { kind: 'link'; href: string; lang: string; label: string }
  | { kind: 'none'; message: string };

// Either a link to the same page in the other language, or a plain message.
// A page can name a fallback (a tag in one language points to the tags page of the other); the fallback is only
// for the switcher, never for hreflang or the sitemap.
export function switcherState(
  key: PageKey,
  locale: Locale,
  table: RouteTable = routes,
  fallback?: string,
): SwitcherState {
  const href = alternateFor(key, locale, table) ?? fallback;
  if (!href) return { kind: 'none', message: t(locale, 'lang.missing') };
  const target = otherLocale(locale);
  return { kind: 'link', href, lang: localeInfo[target].tag, label: localeInfo[target].label };
}

// Page title and description from the UI strings. Section pages share one pattern.
export function pageMeta(key: PageKey, locale: Locale): { title: string; description: string } {
  const name = t(locale, 'site.name');
  if (key === 'home') return { title: t(locale, 'home.title'), description: t(locale, 'home.description') };
  const title = t(locale, `${key}.title` as UiKey);
  const description = t(locale, `${key}.description` as UiKey);
  return { title: `${title} | ${name}`, description };
}

// A date as text in the page language, for example "9 December 2026" or "9 грудня 2026 р.".
// UTC, so the day does not move with the reader's time zone (post dates are plain days).
export function formatDate(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(localeInfo[locale].tag, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}
