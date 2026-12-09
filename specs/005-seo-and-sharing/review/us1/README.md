# Review: US1, the right preview on any page

Run 2026-12-09 on a default build (`npm run build`, 14 pages; the sample posts are drafts).

## Results

- `node scripts/check-seo.ts`: passed on 14 HTML pages, 2 of them 404 pages. The script checks, for every page except the 404 pages: title, description, absolute canonical, hreflang `en`, `uk` and `x-default` (English), Open Graph title, description, URL, site name, type, locale and alternate locale, Twitter card, title and description, `og:url` equal to the canonical, no `localhost`. For the 404 pages it checks `noindex` and the absence of canonical, hreflang, Open Graph, Twitter and feed tags. For home it checks the description names software engineering, architecture, system design and AI and is not frontend-only. For About it checks the description names the author.
- The script also fails when it should: on a broken copy of `dist/` it reported a missing `noindex`, a missing canonical, a differing `og:url` and the old generic About description, and exited with code 1.
- About description (owner approved on 2026-12-09 after adding NestJS and Java and dropping "hiring"):
  - en: "Software engineer in Lisbon. React, Next.js, TypeScript, NestJS and Java. I lead teams and write about architecture and tooling." (128 characters)
  - uk: "Software engineer у Лісабоні. React, Next.js, TypeScript, NestJS і Java. Веду команди й пишу про архітектуру та інструменти." (the Ukrainian dictionary stays marked for native review)
- `npm test`: 95 of 95. `npx astro check`: 0 errors, 0 warnings.

## Moved

T010 (the feed link) moved to T037, so no page links to a missing feed.

## Gaps

- No share-preview checker was run (needs a public URL). The tags are checked in the built HTML only.
- The Ukrainian About description is not reviewed by a native speaker.
- Pages added later (tag pages, `life` posts) are covered only because the script reads every built page.
