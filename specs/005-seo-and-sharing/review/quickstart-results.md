# Quickstart results: SEO and sharing (2026-12-09)

Commands run on the final code: `npm test` 123 pass, 0 fail; `npx astro check` 0 errors, 0 warnings; `npm run build` 14 pages (samples are drafts); `node scripts/check-seo.ts dist` passed (14 HTML pages, 2 of them 404). Steps that need published posts ran in a scratch copy made by `scripts/with-sample-posts.sh` (20 pages; the repo keeps `draft: true`). All scratch copies were deleted.

| # | Result | Evidence |
|---|---|---|
| 1 | Pass | Home head: title, description (names software engineering, architecture, system design, AI), canonical `https://notatki.dev/`, hreflang en, uk and x-default, Open Graph and Twitter tags. `check-seo` enforces the same on all 12 indexable pages in the default build and all 18 in the scratch build. |
| 2 | Pass | About en: "Software engineer in Lisbon. React, Next.js, TypeScript, NestJS and Java. I lead teams and write about architecture and tooling." About uk: "Software engineer у Лісабоні. React, Next.js, TypeScript, NestJS і Java. Веду команди й пишу про архітектуру та інструменти." |
| 3 | Pass | `404.html` head: `<meta name="robots" content="noindex">`, no canonical, hreflang, Open Graph or Twitter tag, no feed link. (The two `hreflang` matches in the file are attributes of body links, not head tags.) |
| 4 | Pass | Scratch build: post head has `og:image` (absolute), width 1200, height 630, alt = title, `twitter:card` `summary_large_image`; checked by `check-seo`. |
| 5 | Pass | Six cards built, 1200 x 630, 30,300 to 38,312 bytes. All six viewed by eye at 600 px wide (`review/us2/cards-sheet-600.png`, added by T050): titles readable, Ukrainian complete, nothing near the edges. The gauge glyph shows on the note and on the story (tags `performance, postmortem`: the first matching tag wins), the focus-ring glyph on the guide; the quickstart text expected a postmortem glyph and was corrected. Glyphs per topic are in `review/glyph-samples.png`. |
| 6 | Pass | `check-seo`: every post image exists in `dist/`, at most 300 KB, 1200 x 630 from the header; a removed file is reported. |
| 7 | Pass | `review/us2/card-long-uk.png`, `card-long-title-en.png`, `card-long-word.png`: ellipsis, all text inside the safe area. Two bugs found here were fixed (squeezed glyph tile, overflowing word). |
| 8 | Pass | 800 x 419 cover: `Posts: cover of theme-without-flash/index.en.mdx is 800 by 419. It must be at least 1200 by 630.` A valid 2400 x 1260 cover became a 1200 x 630 JPEG (8.9 KB). |
| 9 | Pass | `robots.txt`: `Allow: /` and `Sitemap: https://notatki.dev/sitemap.xml`. Sitemap: 12 `<url>` entries in the default build (6 pages x 2 languages, with alternates); no 404; no draft. Scratch build lists posts too and `check-seo` requires sitemap = the exact set of canonicals. |
| 10 | Pass | Home: `WebSite`. About: `Person` (name, jobTitle, Lisbon, url, sameAs: LinkedIn, GitHub, two project sites), no email (0 matches for `mailto` or `@gmail`). Post: `BlogPosting` with image (US3 and US2 reviews). |
| 11 | Not run | No external structured-data validator was used (needs the live domain). Local check: every block parses, types and fields are enforced by `check-seo` and `tests/seo-jsonld.test.ts`. |
| 12 | Pass locally | Both feeds parse with Python `xml.etree` and `feedparser` (bozo 0, 3 entries each, newest first). W3C validator not run (needs a public URL). See `review/us4/README.md`. |
| 13 | Pass | `grep -rl localhost dist` finds nothing in the default build or the scratch build. `PUBLIC_SITE_URL` is unset and there is no `.env` file, so the default `https://notatki.dev` is used. |
| 14 | Pass | Scratch build, same machine: 3 published posts 9.33 s to 10.87 s wall (two runs), 4 posts (one new folder, nothing else edited) 10.38 s to 10.54 s build time, 11.82 s to 11.90 s wall: about +1.0 s. The new post got its page, both cards, sitemap entries, feed items and passed `check-seo` with no other edit (FR-020). JavaScript in `dist/_astro`: 16,210 bytes in one file, the same in both builds. The diff since `fddf823` adds only `application/ld+json` script tags, no client script. |
| 15 | Partly checked | Lighthouse (desktop, dark): Accessibility 100, Best Practices 100, SEO 100 on home, posts, guides, life, tags, About and one post. Mobile: the Ukrainian post and Ukrainian About, also 100 in all three. 9 of 18 pages in the scratch build. See gaps. |
| 16 | Not run | Needs a deployed site and a chat that shows previews. |

## Layout shift (SC-002 and the 002 gate)

`cls-posts-s.mjs` over the scratch build: 12 post pages (3 posts x en and uk x 375 and 1280 px) x 8 cold loads each = 96 loads. Maximum CLS 0, no load with a non-zero value.

## Gaps

1. Lighthouse **Performance** was not measured: the Lighthouse tool here leaves it out. Layout shift is 0 as above. Run Lighthouse performance (or Lighthouse CI, feature 006) on the deployed site.
2. Lighthouse covered 9 of 18 pages. Not run: the other Ukrainian pages (home, posts, guides, life, tags; same templates as the English ones, which scored 100) and the 404 page.
3. (Closed by T050: all six cards viewed at 600 px.)
4. No external validators (structured data, feed, Open Graph, X, LinkedIn): all need the live domain. Check after deploy.
5. Telegram caches link previews; use @WebpageBot to refresh after deploy.
6. The sitemap needs to be submitted to Google Search Console by the owner after the first real post.
7. Ukrainian copy (About description, card labels, feed text) is not native-reviewed.
8. Cards were judged at full size only, not at the small sizes social apps show.
9. T045 (`CLAUDE.md` and memory), T046 (converge) and T047 (delete the samples) are still open; T045 and T047 need the owner.

## Screenshots (T044)

`review/screens/`: About and one post (the sample "A theme that does not flash") at 375, 768 and 1280 px, light and dark, English and Ukrainian: 24 images, named `<page>-<lang>-<theme>-<width>.png`; plus the six built cards `card-<slug>-<lang>.png`. Feature 005 changes no visible UI (head tags, endpoints, feed link), and the pages look as in features 002 and 007. I looked at three of the 24 (post uk dark 375, About en light 1280, post en light 768): no overlap, no cut text. The other 21 were not viewed by eye. A first set was discarded because a stale preview server from an earlier scratch copy answered with its 404 page; the set in the folder was re-shot against the right build.
