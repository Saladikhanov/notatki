import type { Locale } from '../../i18n/locales.ts';
import { escapeXml, rfc822 } from './xml.ts';

// Where each language's feed lives.
export const feedPath = (locale: Locale) => (locale === 'uk' ? '/uk/rss.xml' : '/rss.xml');

// RSS 2.0 builder (feature 005). Pure: tests import this file without Astro.

export interface FeedChannel {
  title: string;
  link: string; // absolute home of the language
  description: string;
  language: string; // "en" or "uk"
  selfUrl: string; // absolute URL of the feed
}

export interface FeedItem {
  title: string;
  link: string; // absolute; also the guid
  date: Date;
  summary: string;
  tags: string[];
  author: string; // the author's name (dc:creator); never an email
}

// Items are sorted newest first here, so the caller does not have to. With no items, a valid channel and no lastBuildDate.
export function buildFeed(channel: FeedChannel, items: FeedItem[]): string {
  const sorted = [...items].sort((a, b) => b.date.getTime() - a.date.getTime());
  const lines: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">',
    '  <channel>',
    `    <title>${escapeXml(channel.title)}</title>`,
    `    <link>${escapeXml(channel.link)}</link>`,
    `    <description>${escapeXml(channel.description)}</description>`,
    `    <language>${escapeXml(channel.language)}</language>`,
    `    <atom:link href="${escapeXml(channel.selfUrl)}" rel="self" type="application/rss+xml" />`,
  ];
  if (sorted[0]) lines.push(`    <lastBuildDate>${rfc822(sorted[0].date)}</lastBuildDate>`);
  for (const item of sorted) {
    lines.push(
      '    <item>',
      `      <title>${escapeXml(item.title)}</title>`,
      `      <link>${escapeXml(item.link)}</link>`,
      `      <guid isPermaLink="true">${escapeXml(item.link)}</guid>`,
      `      <pubDate>${rfc822(item.date)}</pubDate>`,
      `      <description>${escapeXml(item.summary)}</description>`,
      `      <dc:creator>${escapeXml(item.author)}</dc:creator>`,
      ...item.tags.map((tag) => `      <category>${escapeXml(tag)}</category>`),
      '    </item>',
    );
  }
  lines.push('  </channel>', '</rss>', '');
  return lines.join('\n');
}
