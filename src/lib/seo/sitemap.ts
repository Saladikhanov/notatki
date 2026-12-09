import type { Locale } from '../../i18n/locales.ts';
import { localeInfo, locales } from '../../i18n/locales.ts';
import { escapeXml, isoDate } from './xml.ts';

// Sitemap builder (feature 005). Pure: tests import this file without Astro.

// One page in each language, with absolute URLs. A language may be missing.
export interface SitemapPage {
  urls: Partial<Record<Locale, string>>;
  lastmod?: Date | undefined;
}

// One <url> per page and language. Each carries the alternates for every language that exists, and
// x-default, which points to the English page (or to the only page there is).
export function buildSitemap(pages: SitemapPage[]): string {
  const lines: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ];
  for (const page of pages) {
    const present = locales.filter((l) => page.urls[l]);
    const xDefault = page.urls.en ?? (present[0] ? page.urls[present[0]] : undefined);
    for (const locale of present) {
      lines.push('  <url>');
      lines.push(`    <loc>${escapeXml(page.urls[locale] as string)}</loc>`);
      if (page.lastmod) lines.push(`    <lastmod>${isoDate(page.lastmod)}</lastmod>`);
      for (const other of present) {
        lines.push(
          `    <xhtml:link rel="alternate" hreflang="${localeInfo[other].tag}" href="${escapeXml(page.urls[other] as string)}" />`,
        );
      }
      if (xDefault) lines.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(xDefault)}" />`);
      lines.push('  </url>');
    }
  }
  lines.push('</urlset>', '');
  return lines.join('\n');
}

// The text of /robots.txt: allow everything and name the sitemap.
export function buildRobots(sitemapUrl: string): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${sitemapUrl}\n`;
}
