# Research: Tag pages

No external unknowns. The decisions below come from reading the current code on 2026-12-10.

## R-01: Where tag pages get their data
**Decision**: Build the tag index from `getPosts()` per language. A tag exists in a language only if a published post of that language uses it.
**Rationale**: `getPosts()` already returns published posts (drafts only in dev) with normalised tags (`normaliseTags`). No new data source.
**Alternatives**: a content collection for tags (rejected: nothing to store, tags have no description in scope); reading tags per slug across languages (rejected: the spec says per language).

## R-02: Address rule for a tag
**Decision**: After normalisation a tag must match `^[a-z0-9]+(-[a-z0-9]+)*$`; otherwise `validatePosts` fails naming the file and tag.
**Rationale**: The address equals the tag in both languages (spec decision A), so it must be safe without encoding. All current tags comply. Cyrillic tags would need percent-encoding and would differ per language, which the clarification rejected.
**Alternatives**: transliterate (rejected: surprising); allow any character and encode (rejected: unreadable addresses, mismatch between languages).

## R-03: Single-language pages in head tags
**Finding**: `PageHead` loops over languages and skips a missing path (correct), but `x-default` is `table[pageKey].en ?? paths?.en ?? '/'`, which gives `/` for a Ukrainian-only tag. `buildSitemap` already handles one-language pages (test exists).
**Decision**: Fix `x-default` to use en when present, else the page that exists. Add a test through the head helper or a build check in `check-seo`.

## R-04: The language switcher on a page with no pair
**Finding**: `switcherState` returns a plain message ("not available") when the path for the other language is missing. This is right for a post (a missing pair is a build error anyway) and not helpful for a tag.
**Decision**: Add an optional fallback to `switcherState`. Tag pages pass the tags page of the other language. The head alternates are not affected.

## R-05: Ukrainian plural forms
**Decision**: `Intl.PluralRules('uk')` gives `one`, `few`, `many`, `other`; `en` gives `one`, `other`. Strings carry one entry per form. Tested for 0, 1, 2, 5, 11, 21, 22.
**Rationale**: built into Node and browsers; no dependency.
**Alternatives**: a hand-written rule (rejected: the standard already has it).

## R-06: Checks and CI
**Finding**: `check-seo.ts` requires `en`, `uk` and `x-default` alternates on every page. It must allow one-language pages. `scripts/check-links.ts` (feature 006) already follows links, so tag links are covered. `page-types.ts` (feature 006) lists page types for the Lighthouse audit; a `tag` type should be added so a tag page is audited.
**Decision**: change `check-seo.ts` and `page-types.ts` in this feature; update the CI contract of feature 006 when 006 resumes (one extra audited page per language).

## R-07: Out of scope, recorded for later
- Row glyph tiles in post lists (original topic glyphs, inline SVG).
- Post diagrams as an inline SVG MDX component (first use: BFF part 3).
- Tag filter controls inside `/posts` and `/guides`.
