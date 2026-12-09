# Review: US3, found by search engines

Run 2026-12-09. Two builds: the default build (14 pages, sample posts are drafts) and a scratch build with the sample posts published (`scripts/with-sample-posts.sh`, 20 pages, deleted afterwards). The repo keeps `draft: true`.

## Results

- `npm test`: 106 of 106 (new: `seo-sitemap`, `seo-jsonld`, `seo-about-links`). `npx astro check`: 0 errors, 0 warnings.
- `node scripts/check-seo.ts` passes on both builds (14 and 20 HTML pages, 2 of them 404 pages). It now also checks:
  - the sitemap lists exactly the canonical URLs of the built pages: every one is in it, and nothing else is (so no draft and no 404 page);
  - `robots.txt` allows crawling and names `https://notatki.dev/sitemap.xml`;
  - every JSON-LD block parses; home has `WebSite`, About has `Person` with name, job title, address and `sameAs`, a post has `BlogPosting` with its required fields; no other page has structured data; no block holds an email address.
- The check fails when it should: on a broken copy it reported a changed sitemap entry, a 404 entry, an email in the `Person` block, an unparsable block and a missing `robots.txt` (7 failures, exit 1).
- Default build: `sitemap.xml` has 12 `url` entries (6 pages × 2 languages); no post entries because the posts are drafts. Scratch build: 18 entries, the three posts included with `lastmod`.
- `Person.sameAs` (both languages): LinkedIn, GitHub, `https://www.tlaloc-restaurant.pt/en`, `https://cutler.com.ua/en`. No email. The name is "Arsen Saladikhanov" (owner said "me" on 2026-12-09).
- `BlogPosting`: headline, description, `datePublished`, `dateModified` (`updated` or the date), `inLanguage`, `author`, `mainEntityOfPage` and `url`. The `image` field arrives with the cards (T031).

## Gaps

- No external structured-data validator was run (it needs a public URL or a manual paste). To do before release.
- `BlogPosting.image` and the post `og:image` come with US2.
- Lighthouse SEO on these pages is part of T040.
