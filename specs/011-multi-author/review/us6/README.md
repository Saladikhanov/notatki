# US6 review: contributor guide

Date: 2026-12-10. Slice: T046 to T048 (T049 partly: timing not done). Nothing is committed, deployed or published.

## Built

- `src/content/docs/contribute.{en,uk}.md`: what Notatki is, the three kinds of files (author profile, post, discipline) with examples and every field, the bilingual rule, the writing standard, review by the owner, the CC BY licence with the visible marker `LICENCE-WORDING-PENDING`, cross-posting with a canonical link, and "No Git? Start here" in six steps. Ukrainian needs native review.
- `docs` collection in `src/content.config.ts`; route key `contribute`; `ContributePage.astro` (post stylesheet, code copy button, repository link only when `site.repoUrl` is set); routes `/contribute/` and `/uk/contribute/`.
- Links: footer (Contribute next to Tags) and the About lead.
- `tests/contribute-guide.test.ts`: 11 tests; both guides name every field, CC BY, pull request, canonical; every schema field of authors, posts and disciplines must be in the guide; no sentence over 30 words; same heading count.
- Owner changes in this slice: removed "Every post exists in English and Ukrainian" from the home intro and the About text; replaced the footer line "No trackers. Fonts are self-hosted. Built with Astro." with "© 2026 Notatki" in both languages.

## Results (real output)

- `npm run verify`: 0 type errors, 226 of 226 tests, 38 pages built, `check-seo` passed, contrast and fonts passed, `check-links`: no broken internal links.
- Code blocks in the guide render as `figure.code` (copy button script included).
- `LICENCE-WORDING-PENDING` is in both built guide pages on purpose; a release build (`RELEASE_BUILD=1`) fails on it.

## Gaps

- T049 not done: the guide is not timed with a person who has not seen the repo (SC-003). Not measured.
- No screenshots or `web-design-guidelines` audit of the guide page yet.
- The repository link is hidden until you confirm `site.repoUrl`.
- The footer no longer states "no trackers"; CLAUDE.md still says to keep "0 trackers" honest (still true, only not shown).
- Ukrainian guide and the licence wording need your review.
