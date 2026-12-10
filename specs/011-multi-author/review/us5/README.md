# US5 review: credit in structured data, feed and card

Date: 2026-12-10. Slice: T037 to T045. Nothing is committed, deployed or published.

## Built

- `src/lib/seo/jsonld.ts`: `website()` takes an optional `publisher` (Organization, name and url only); `person()` takes `id` (`@id`) and `image`, and leaves out `address` when there is no city.
- `src/lib/seo/data.ts`: the home `WebSite` carries the publisher; `BlogPosting` credits the post's author name and links to the author page; new `authorJsonLd()` (name, role, https links, photo only if given, `@id` = author page, never the email); the About `Person` gets `@id` = the owner's author page only when that page exists in the language.
- Author pages (`src/pages/authors/[id].astro`, uk twin) emit that `Person` block.
- `src/lib/seo/feed.ts` and `feed-endpoint.ts`: `xmlns:dc` and one `<dc:creator>` per item.
- `src/lib/seo/card.ts` and `card-endpoint.ts`: the author name sits in the header between the type and the date, cut at 26 characters (`AUTHOR_MAX_CHARS`). Colours unchanged; `check-contrast` passes.
- `src/lib/page-types.ts`: `authors`, `author`, `discipline`, `contribute`. `contribute` is reported as "skipped, not built" until T047.
- Sitemap: authors and disciplines were already added in phase 2 to 6 (loop over `pageKeys` plus one entry per live author and discipline); no change needed.
- `scripts/check-seo.ts`: author pages must carry a `Person` with `@id` equal to `url`; `WebSite` must have a publisher; a post's `BlogPosting` author must equal the byline name and link, and the link must lead to a built page; every feed item needs `dc:creator` and the namespace; "personal blog" (and the Ukrainian form) must appear nowhere in built HTML; `RELEASE_BUILD=1` also fails when the guide still has `LICENCE-WORDING-PENDING`.

## Results (real output)

- `npm run verify`: 0 type errors, 215 of 215 tests, 36 pages built, `check-seo` passed, contrast and fonts passed, `check-links`: no broken internal links.
- `node scripts/list-page-types.ts`: 22 page types audited (author, authors, discipline in both languages); `contribute` skipped, not built yet.
- Real build: `<dc:creator>` on 3 of 3 items in each feed (Arsen Saladikhanov; Арсен Саладіханов); home `WebSite` has the publisher; author `Person` has `@id`, role and the two given links; post `BlogPosting` author links to `/authors/arsen-saladikhanov/`.

## SC-006: two authors (scratch copy, not in the repo)

A scratch copy of the project got a second author "Test Designer" (en and uk files) and a copy of one post credited to them, with discipline design.

- Build: 42 pages; `check-seo` passed on it.
- The new post: JSON-LD author "Test Designer" with the link `/authors/test-designer/`; byline "By Test Designer, Product designer"; feed item `<dc:creator>Test Designer</dc:creator>`; the share card (uk) shows "Тест Дизайнер" in the header (looked at the PNG: one line, no overflow).
- The other posts stayed credited to the owner in all three places.
- Sitemap lists both author pages. The scratch folder was deleted afterwards.

## Gaps

- The `WebSite` block is on the home page only, as in feature 005; the contract wording "every page" is not met and was not before. Say if you want it on every page.
- A very long author name is cut at 26 characters on the card; tested with a Cyrillic name in the unit test, seen in the PNG only for a short name.
- No external validator (schema.org, feed validator) was run. Lighthouse not run.
