# Implementation Plan: SEO and sharing

**Branch**: `005-seo-and-sharing` | **Date**: 2026-12-09 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/005-seo-and-sharing/spec.md`

## Summary

Make every page share, index and follow well. The site gets complete head tags, a topic-based share card for every post (drawn at build time with `satori` and `@resvg/resvg-js`), JSON-LD for the home, About and post pages, a sitemap, `robots.txt` and one RSS feed per language. Sitemap and feeds are small Astro endpoints with pure XML builders and no new dependency. Everything comes from the post files, the About content and the site settings. No client JavaScript is added.

## Technical Context

**Language/Version**: TypeScript on Node 22.23.4 or newer; Astro 7.4.14 static output

**Primary Dependencies**: existing Astro and MDX; new dev-only `satori` and `@resvg/resvg-js` (approved 2026-12-09); `fonttools` runs once by hand to make font files (not a project dependency)

**Storage**: files only; static TTF fonts for the card in `src/assets/card-fonts/`

**Testing**: `node --test` for the pure modules (topics, title fitting, XML and JSON-LD builders, cover rule); a post-build script `scripts/check-seo.ts` reads `dist/`; Lighthouse and a structured-data and feed validator by hand

**Target Platform**: static site on Vercel

**Project Type**: single Astro project

**Performance Goals**: build time grows by under 5 seconds per added post (SC-007); no extra JavaScript on any page

**Constraints**: each card 1200 by 630 and at most 300 KB; all absolute URLs from `Astro.site`; no `localhost` in `dist/`; no invented personal facts

**Scale/Scope**: 3 sample posts now, tens later; 2 languages; 7 topics plus a neutral glyph

## Constitution Check

| Principle | Result |
|---|---|
| I. Zero-JS by default | Pass. Share images are PNG or JPEG because social crawlers do not read WebP or AVIF; the AVIF/WebP rule covers page images, not share images. Cards, sitemap, feeds and JSON-LD are build output. JSON-LD is data, not a script that runs. FR-022 and SC-007 check that the JavaScript size does not grow. |
| II. Bilingual | Pass. Each language gets its own head, card, feed and structured data. The card fonts cover і, ї, є, ґ (R-03). The Ukrainian About description is marked for native review. |
| III. Honest content | Pass with one open point: the author display name for `Person` is not in the settings. The plan adds the field and asks the owner before shipping the JSON-LD. No metric or email is published. |
| IV. Crafted design | Pass. The card follows graphite Aqua and the iPod screen style, uses original glyphs and the approved gloss budget (none on the card except the iPod panel look already approved). |
| V. Minimal dependencies | Pass. Only `satori` and `@resvg/resvg-js`, both approved on 2026-12-09. Sitemap and RSS are hand-written to avoid two more packages (R-01). |
| Engineering standards | Pass. Head tags and `BlogPosting` match the standard list. |
| Workflow | This plan follows the spec. Review gates stay. |

No violation. The complexity table is empty.

## Project Structure

### Documentation (this feature)

```text
specs/005-seo-and-sharing/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── head-tags.md
│   ├── sitemap-robots.md
│   ├── json-ld.md
│   ├── feeds.md
│   └── og-card.md
└── tasks.md            # next step: /speckit-tasks
```

### Source Code

```text
src/
├── lib/seo/
│   ├── topics.ts        # topic list, topicFor(tags)
│   ├── glyphs.ts        # original glyph paths, one per topic and neutral
│   ├── card.ts          # fitTitle(), cardTree() for satori
│   ├── jsonld.ts        # website(), person(), blogPosting()
│   ├── sitemap.ts       # buildSitemap(entries)
│   └── feed.ts          # buildFeed(channel, items), xml escape, RFC 822 date
├── assets/card-fonts/   # static TTF: Source Sans 3 600 and 700, JetBrains Mono 400 (latin + cyrillic) and README
├── components/PageHead.astro   # new optional props: image, ogType, dates, jsonLd, feed
├── content.config.ts    # posts: optional cover (image())
├── config/site.ts       # site.author
├── lib/posts.ts         # cover size rule (pure)
├── lib/posts-data.ts    # preview image data on each post
└── pages/
    ├── sitemap.xml.ts
    ├── robots.txt.ts
    ├── rss.xml.ts
    ├── og/[slug].png.ts
    └── uk/
        ├── rss.xml.ts
        └── og/[slug].png.ts

scripts/
├── make-card-fonts.md   # the one-off command for the static fonts
└── check-seo.ts         # post-build check of dist/

tests/
├── seo-topics.test.ts
├── seo-card.test.ts
├── seo-jsonld.test.ts
├── seo-sitemap.test.ts
└── seo-feed.test.ts
```

**Structure decision**: one pure module per concern under `src/lib/seo/` so each rule is tested without Astro. Endpoints and `PageHead.astro` only wire data to output.

## Work order

1. **Foundation**: install the two dev dependencies after one more owner confirmation of the exact versions; make the card fonts and their README; add `site.author`; add the `cover` field and its rule.
2. **US1 (head tags)**: extend `PageHead.astro`; write the real About description in both languages; home, posts and guides already have correct text. Check the 404 page.
3. **US3 (sitemap, robots, JSON-LD)**: pure builders and tests; endpoints; JSON-LD for home and About, then posts.
4. **US2 (cards)**: topics, glyphs (shown to the owner as samples first), title fitting, card tree, endpoints for both languages, preview data in the head and `BlogPosting.image`.
5. **US4 (RSS)**: feed builder, two endpoints, feed link in the head.
6. **Polish**: `scripts/check-seo.ts`, contrast check for the card colours, Lighthouse, validators, screenshots, update `CLAUDE.md` status, converge.

## Risks and open points

- **No published post**: all samples are drafts, so a default build has no post to test. Task T048 defines a scratch-copy test method; nothing is published.
- **Card weight**: if a PNG passes 300 KB, flatten the gradient (R-04). Measured in the first card.
- **Author name**: needs the owner (Constitution III). The name blocks `Person` and `BlogPosting` (FR-017, FR-018): ship neither without it. `WebSite` does not need it.
- **Topic tags and glyphs**: the owner sees samples before all seven are drawn (spec, open questions).
- **Static fonts**: the instancing step needs a one-off Python environment. The generated files are committed, so the build never needs Python.
- **Spec assumption**: it says feature 002 has no code. That is out of date; 002 is built. The first assumption is corrected in the spec.

## Complexity Tracking

None.
