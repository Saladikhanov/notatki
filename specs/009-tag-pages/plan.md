# Implementation Plan: Tag pages

**Branch**: none (works on `main`) | **Date**: 2026-12-10 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/009-tag-pages/spec.md`

## Summary

Make post tags real navigation. A tag on a post becomes a link. `/tags/` and `/uk/tags/` list every tag in use with a post count. `/tags/<tag>/` and `/uk/tags/<tag>/` list the published posts that use the tag, as the same rows the other lists use. All pages are static HTML built from the existing post data, with no client script. A new pure module `src/lib/tags.ts` holds the rules (index, counts, order, address, plural form). The sitemap, the head tags, the language switcher and `check-seo` learn about single-language pages, which tags make possible for the first time.

## Technical Context

**Language/Version**: TypeScript, Astro 7.4.14 (static output), Node 22.

**Primary Dependencies**: none new. Uses the existing post data (`src/lib/posts.ts`, `src/lib/posts-data.ts`), `PostList`/`PostRow`, the route table and the SEO builders of feature 005.

**Storage**: none. Tags come from post frontmatter at build time.

**Testing**: `node --test` for the pure rules (`tests/tags.test.ts`, additions to `tests/posts.test.ts`, `tests/seo-sitemap.test.ts`, `tests/switcher.test.ts`, `tests/page-types.test.ts`); a real build checked by `scripts/check-seo.ts`, `scripts/check-links.ts`, `astro check`; Lighthouse and screenshots by hand per `quickstart.md`.

**Target Platform**: static site on Vercel; modern browsers; 320 px to desktop; light and dark themes.

**Project Type**: web (single Astro project).

**Performance Goals**: Lighthouse 95+ in all four categories on mobile and desktop for the new page types, layout shift 0.

**Constraints**: zero page-specific JavaScript (constitution I); rows not cards, no new gloss (constitution IV, `docs/design.md`); no new dependency (V); both languages (II); sentence case copy.

**Scale/Scope**: a few tags (4 now). The design must not assume more than about 50 tags, so no pagination and no search.

## Constitution Check

| Principle | Result |
|---|---|
| I. Zero-JS by default, Lighthouse 95+, WCAG AA | Pass. Pure HTML pages. Tag links have visible focus (existing link style). Mobile 320 px and 200% text are in the quickstart. |
| II. Bilingual | Pass. Every new page and string exists in en and uk. Ukrainian plural forms are handled. A tag used in one language has a page only in that language and hreflang says so. |
| III. Honest content | Pass. Counts come from real posts. Draft posts never count in production. No invented facts. |
| IV. Crafted design | Pass, with a UI brief below. Rows, hairlines, mono tag text, no cards, no gloss. |
| V. Minimal dependencies | Pass. None added. |

No violations. No complexity table needed.

## UI brief (frontend-design, kept small)

- **Tag on a post**: the existing plain mono list in the post header, now links. Colour stays muted; a link looks like a link on hover and focus (underline, the 3px focus ring). No pills, no chips, no `#` decoration.
- **Tags page** (`/tags/`): H1 "Tags", the lead sentence, then rows like the post lists: the tag word as the link (mono, semibold) and the count on the right in muted mono ("2 posts"). A hairline between rows. Most posts first, then alphabetical. No tag cloud, no sizes by count.
- **Tag page** (`/tags/<tag>/`): H1 is the tag word in mono. Under it one line: the count ("2 posts"). Then the standard post rows. A link "All tags" above the H1, small and muted, in the same place as a breadcrumb would sit.
- **Empty tags page**: one written sentence in the 65ch column, like the empty post lists.
- **Narrow screens**: rows stack; the count wraps under the tag word if needed. No horizontal scroll at 320 px.
- Visual identity stays quiet on purpose; the memorable thing on this site is elsewhere.

## Design decisions

1. **One pure module.** `src/lib/tags.ts` builds the index from posts: `tagIndex(posts, locale)` returns tags with their posts and counts, sorted by count descending then by tag; `tagPath(tag, locale)` gives `/tags/<tag>/` or `/uk/tags/<tag>/`; `countKey(locale, n)` picks the plural form with `Intl.PluralRules`; `isValidTag(tag)` tests the address rule. No Astro import, so tests run in plain Node.
2. **Address rule (FR-015).** After the existing normalisation a tag must match `^[a-z0-9]+(-[a-z0-9]+)*$`. `validatePosts` throws a message that names the post file and the tag. This keeps every address safe and equal in both languages.
3. **Routes.** `src/pages/tags/[tag].astro` and `src/pages/uk/tags/[tag].astro`, with `getStaticPaths` from a helper `tagStaticPaths(locale)` in `src/lib/posts-data.ts`. Each path carries `paths` for the other language only when that tag exists there.
4. **Head and alternates.** Tag pages use `pageKey="tags"` with a `paths` override, the way posts do. `PageHead` already skips a missing language. One bug to fix: `x-default` falls back to `/` when English is missing. It must point to the only page that exists (en if present, else the present one), the rule `buildSitemap` already uses. The same head also writes `og:locale:alternate` for the other language unconditionally; it must do so only when that page exists.
5. **Language switcher (FR-011).** `switcherState` gets an optional fallback path. A tag page passes the tags page of the other language, so the switcher always has a target. The hreflang alternates do not use the fallback, because the tags page is not an equivalent page.
6. **Sitemap.** `sitemap.xml.ts` adds one entry per tag with the languages in which it exists. `buildSitemap` already supports one-language pages.
7. **Plural copy.** Strings `tags.count.one/few/many/other` for each language. English uses `one` and `other`. Ukrainian uses all four (1 допис, 2 дописи, 5 дописів, 1,5 → other). Tests pin the forms for 0, 1, 2, 5, 11, 21, 22.
8. **Checks.** `check-seo.ts` stops requiring both `en` and `uk` hreflang on every page; it requires one for each language that has a page, a self link, and an `x-default` that points to en if it exists. It also checks tags: the tags page count equals the rows on each tag page, and every tag page is linked from the tags page. `list-page-types` and `page-types.ts` add a `tag` type so Lighthouse CI audits a tag page (this touches feature 006's check list; see tasks).
9. **Dev drafts.** In `astro dev` draft posts count, as they already do in the lists. Production never counts them.

## Project Structure

### Documentation (this feature)

```text
specs/009-tag-pages/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── tag-routes.md
│   └── tag-metadata.md
├── checklists/requirements.md
└── tasks.md            # created by /speckit-tasks
```

### Source Code (repository root)

```text
src/lib/tags.ts                       # new: pure rules
src/lib/posts.ts                      # edit: tag address check in validatePosts
src/lib/posts-data.ts                 # edit: tagStaticPaths
src/lib/page-types.ts                 # edit: "tag" page type
src/i18n/ui.ts                        # edit: tag strings in en and uk
src/i18n/utils.ts, routes.ts          # edit: switcher fallback, tagPath re-export
src/components/PostPage.astro         # edit: tags become links
src/components/pages/TagsPage.astro   # new: the tags list
src/components/pages/TagPage.astro    # new: one tag
src/components/PageHead.astro         # edit: x-default for a one-language page
src/components/LangSwitch.astro, SiteFooter.astro, layouts/Base.astro  # edit: pass the fallback
src/pages/tags/index.astro, [tag].astro        # edit, new
src/pages/uk/tags/index.astro, [tag].astro     # edit, new
src/pages/sitemap.xml.ts              # edit: tag entries
src/styles/post.css (or tags.css)     # edit: link style, rows for the tags page
scripts/check-seo.ts                  # edit: one-language pages, tag checks
tests/tags.test.ts                    # new
tests/posts.test.ts, seo-sitemap.test.ts, switcher.test.ts, page-types.test.ts  # edit
```

**Structure Decision**: one Astro project, pure rules in `src/lib`, thin page files, as every earlier feature did.

## Complexity Tracking

None.
