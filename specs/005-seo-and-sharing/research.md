# Research: SEO and sharing

Date: 2026-12-09. Each item has a decision, a reason and the options rejected.

## R-01: Sitemap and RSS code

- **Decision**: write both as small Astro endpoints (`sitemap.xml.ts`, `rss.xml.ts`) with pure XML builders in `src/lib/seo/`. No new dependency.
- **Reason**: constitution V asks for approval before any dependency. The sitemap needs only `loc` and `xhtml:link` alternates. An RSS 2.0 item needs five fields. Both are about 40 lines and testable with `node:test`.
- **Rejected**: `@astrojs/sitemap` and `@astrojs/rss`. They work, but they add two packages for files this small, and the sitemap integration needs filters to drop the 404 page.
- **Astro facts** (astro-docs): a file `src/pages/sitemap.xml.ts` builds `/sitemap.xml`; endpoints with an extension are reached without a trailing slash whatever `trailingSlash` says; an endpoint exports `GET` and returns a `Response`; `getStaticPaths` works in endpoints, with props.

## R-02: Card renderer

- **Decision**: `satori` lays out the card (HTML-like object tree to SVG) and `@resvg/resvg-js` draws the SVG as PNG. Both are approved dev-only dependencies (2026-12-09). They run inside an endpoint at build time.
- **Reason**: no browser at build time, no network, same output on every machine. The card can use inline SVG for the glyph.
- **Rejected**: headless Chrome (heavy, flaky in CI), a canvas package (native build steps), hand-written SVG text layout (no word wrap or ellipsis).

## R-03: Fonts for the card

- **Facts**: satori accepts TTF, OTF and WOFF. It does not accept WOFF2. The site fonts are variable WOFF2 files (`src/assets/fonts/`). Satori does not apply variable-font axes, so a variable file gives only its default weight.
- **Decision**: make static TTF instances once, from the repo's own files, with a script that uses `fonttools` (a Python tool, run by hand, not a project dependency): Source Sans 3 at weights 600 and 700 (card title and labels, the iPod screen face), JetBrains Mono at 400 (date and domain). Each has a Latin file and a Cyrillic file. Keep them in `src/assets/card-fonts/`, never in `public/`, so they are not served. Two files under one family name do not fall back by glyph in satori (tested 2026-12-09: Cyrillic drew as empty boxes). Give the Cyrillic file its own name (for example `Source Sans 3 Cyrillic`) and set `fontFamily` to a list, Latin name first. Tested: Ukrainian text and і, ї, є, ґ then render.
- **Licence**: the three families are OFL-1.1. The files stay in the repo for the build only. `src/assets/card-fonts/README.md` records the source files, the weights and the command.
- **Check**: і, ї, є, ґ render (a build test draws a Ukrainian title and checks the PNG is not empty; a screenshot is reviewed).
- **Rejected**: downloading static fonts from a CDN (not self-hosted, not reproducible), adding an npm font package (new dependency), decoding WOFF2 in Node (no built-in decoder).

## R-04: Image size

- **Fact to measure**: the card is flat colours, one gradient and one line glyph, so the PNG should be well under 300 KB. If a card is larger, reduce the gradient to flat bands. No new tool.
- **Decision**: a post-build check (`scripts/check-seo.ts`) fails when any card is over 300 KB or not 1200 by 630.

## R-05: Author cover image

- **Decision**: add an optional `cover` field to the post schema, with Astro's `image()` helper, so the build knows its size. Reject at build time when it is smaller than 1200 by 630 or the ratio is not 1.91 to 1 (tolerance 1%). Output through `getImage` as JPEG at exactly 1200 by 630. Check weight in the post-build check.
- **Reason**: one path for both card and cover; the page head reads one URL.

## R-06: Structured data

- **Decision**: build JSON-LD objects in `src/lib/seo/jsonld.ts` (pure functions) and print them in the page head through `PageHead.astro` as one `<script type="application/ld+json">` per page. It is data, not a script that runs, so it adds no JavaScript.
- **Person**: name from the About content title in the site settings; job title "Software engineer"; city "Lisbon" from `site.bio`; `sameAs` from `site.links.linkedin`, `site.links.github`, and the `Website` link of the `tlaloc` and `cutler` items under `src/content/about/done/`. No email.
- **Open point**: the author's display name is not in `site.ts`. The plan adds `site.author.name` and asks the owner to confirm the exact value before any JSON-LD is shipped (constitution III: no invented facts).

## R-07: Topics and glyphs

- **Decision**: one file, `src/lib/seo/topics.ts`, lists the seven topics. Each has an `id`, the tags that map to it (lowercase, normalised as in feature 002), a label in each language, and a glyph id. The first tag of the post that maps to a topic wins. Glyphs are original line drawings in the style of `CoverGlyph.astro`, as SVG path data in `src/lib/seo/glyphs.ts`.
- **Mapping** (to confirm with the owner as samples): architecture → `architecture`; system design → `system-design`; AI → `ai`; performance → `performance`; accessibility → `accessibility`; leadership and hiring → `leadership`, `hiring`; postmortems → `postmortem`, `postmortems`. The sample posts use `performance`, `accessibility` and `postmortem`.

## R-08: Head tags

- **Decision**: extend `PageHead.astro` with optional props `image` (url, width, height, alt), `ogType` (`website` or `article`), `published`, `modified`, `jsonLd` (array) and a feed link per language. Twitter card is `summary_large_image` when an image exists, else `summary`. Article pages add `article:published_time` and `article:modified_time`.
- **Open Graph locale**: unchanged (`en_US`, `uk_UA`).

## R-09: Localhost guard

- **Decision**: `Astro.site` already comes from `src/config/site-url.ts`. The post-build check scans `dist/` for `localhost` and fails if it finds any. A preview with `PUBLIC_SITE_URL=http://localhost:4321` is for manual checks only; the check runs against a default build.

## R-10: What changed since the spec

- The spec assumed feature 002 was a draft. It is built. Posts exist, so User Stories 2 and 4 can be built now, and the "build US1 and the site-wide parts first" order in the spec is no longer forced. The plan keeps that order anyway because it ships value earlier.
