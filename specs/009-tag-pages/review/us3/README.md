# Review gate: US3, find and share tag pages (T013 to T016)

Date: 2026-12-10. Real results. All scratch work was in throwaway copies; the repo content was not changed.

## Built
- T013 `src/pages/sitemap.xml.ts`: one entry per tag, in the languages where it exists (done early, in the US1 slice).
- T014 `scripts/check-seo.ts`: a tag page needs hreflang for its own language, x-default equal to the English page or to itself when only one language exists, and `og:locale:alternate` only when the other language has the page. New tag rules: the tags page links each built tag page once, the count shown equals the post rows, every built tag page is linked, and a language alternate exists exactly when the same tag has a page in the other language. Other pages keep the old rule (both languages).
- T015 `src/lib/page-types.ts` has a `tag` type; tests updated. The CI Lighthouse list is now 16 pages when a post and a tag page exist (noted in `specs/006-ci-and-deploy/research.md`).

## Scratch checks (T016)
- **A, tag in one language only** (`only-en` added to the English file of part 2): 27 pages built. `/tags/only-en/` exists; no `/uk/tags/only-en/`. Its head has hreflang `en` and `x-default` (both the page itself), no `uk`, and no `og:locale:alternate`. The language switcher points to `/uk/tags/`. The sitemap has one URL for it (3 lines: `loc`, `en` link, `x-default` link). `check-seo` passed (27 pages) and `check-links` passed.
- **B, broken page:** removing the description from that page made `check-seo` fail with `tags/only-en/index.html: missing description`.
- **B2, count mismatch:** changing the rows of `/tags/bff/` made `check-seo` fail with `tags/index.html: /tags/bff/ shows 2 posts but the tag page has 1 rows`.
- **C, invalid tag:** adding `Привіт` to the Ukrainian file stopped the build with `Posts: bff-hide-the-token/index.uk.mdx: tag "Привіт" is not a valid address (use letters a-z, digits and hyphens).`

## Gaps
- The reverse case (a tag only in Ukrainian) was not built; the rules are symmetric and the unit tests cover `xDefaultPath` and the sitemap for a Ukrainian-only page.
- The switcher fallback was read from the built HTML, not clicked.
- No external validators (they need the live domain; feature 006).
