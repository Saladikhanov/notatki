import { getCollection } from 'astro:content';
import type { Locale } from '../../i18n/locales.ts';
import { localeInfo } from '../../i18n/locales.ts';
import { routes } from '../../i18n/routes.ts';
import { site } from '../../config/site.ts';
import type { JsonLd } from './jsonld.ts';
import { aboutPage, blogPosting, person, website } from './jsonld.ts';
import { t } from '../../i18n/utils.ts';
import type { AuthorProfile } from '../authors.ts';
import { authorPath } from '../authors.ts';
import { liveAuthors } from '../posts-data.ts';
import type { Post } from '../posts.ts';
import { projectSites } from './about-links.ts';

// Astro wrappers: read the site settings and the About content, return ready JSON-LD for the head.

const absolute = (path: string, siteUrl: URL) => new URL(path, siteUrl).href;

// One publisher for the whole site, in both languages: the @id does not change with the language.
const publisherId = (siteUrl: URL) => absolute('/#organization', siteUrl);

// The owner's @id. It is the owner's author page when that page exists in this language, else the About page.
// The WebSite, the About page and the posts all use it, so they describe one person.
async function ownerRef(locale: Locale, siteUrl: URL) {
  const ownerLive = (await liveAuthors(locale)).some((a) => a.id === site.ownerAuthorId);
  const about = absolute(routes.about[locale] as string, siteUrl);
  return { id: ownerLive ? absolute(authorPath(site.ownerAuthorId, locale), siteUrl) : about, name: site.author.name, url: about, live: ownerLive };
}

export async function websiteJsonLd(locale: Locale, siteUrl: URL): Promise<JsonLd> {
  const url = absolute(routes.home[locale] as string, siteUrl);
  const { id, name, url: ownerUrl } = await ownerRef(locale, siteUrl);
  const owner = { id, name, url: ownerUrl };
  return website({
    name: site.name,
    url,
    inLanguage: localeInfo[locale].tag,
    publisher: { name: site.name, url, id: publisherId(siteUrl), founder: owner },
    creator: owner,
  });
}

export async function personJsonLd(locale: Locale, siteUrl: URL, image?: string): Promise<JsonLd> {
  const about = await getCollection('about');
  const sameAs = [site.links.linkedin, site.links.github, ...projectSites(about)].filter((v): v is string => Boolean(v));
  const owner = await ownerRef(locale, siteUrl);
  return aboutPage({
    name: t(locale, 'about.title'),
    url: owner.url,
    inLanguage: localeInfo[locale].tag,
    mainEntity: person({
      id: owner.id,
      name: site.author.name,
      jobTitle: site.author.jobTitle,
      description: site.founderLine[locale],
      city: site.author.city,
      url: owner.url,
      sameAs,
      image,
    }),
  });
}

// BlogPosting for one post. `image` is the absolute preview image URL once it exists.
export function blogPostingJsonLd(post: Post, siteUrl: URL, image?: string): JsonLd {
  return blogPosting({
    headline: post.title,
    description: post.summary,
    published: post.date,
    modified: post.updated ?? post.date,
    inLanguage: localeInfo[post.locale].tag,
    url: absolute(post.href, siteUrl),
    author: {
      name: post.authorName ?? post.author,
      url: absolute(authorPath(post.author, post.locale), siteUrl),
      id: absolute(authorPath(post.author, post.locale), siteUrl),
    },
    publisher: { name: site.name, url: absolute(routes.home[post.locale] as string, siteUrl), id: publisherId(siteUrl) },
    image,
    sections: post.topicLabels,
  });
}

// Person for one author page. Only facts the author gave: name, role, https links, photo. Never the email.
export function authorJsonLd(author: AuthorProfile, locale: Locale, siteUrl: URL, image?: string): JsonLd {
  const url = absolute(authorPath(author.id, locale), siteUrl);
  return person({
    id: url,
    name: author.name,
    jobTitle: author.role,
    url,
    sameAs: author.links.map((l) => l.href).filter((h) => h.startsWith('https://')),
    image,
  });
}
