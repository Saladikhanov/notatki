# Quickstart: validate feature 011

Run from the repository root. `npm run verify` runs the checks in order; the scenarios below prove the behaviour end to end. Record real output in `review/quickstart-results.md`; a check that was not run is not reported as passed.

## Prerequisites

- Node 22, `npm ci`.
- A scratch copy for failure cases (do not edit real content): `scripts/with-sample-posts.sh` builds a scratch copy; for the failure scenarios copy `src/content` into the scratchpad directory and point the build at it, or revert the edit afterwards with `git checkout`.

## 1. Happy path (US1, US2, US3)

1. `npm run verify`
2. Open `dist/` (or `npm run preview`) and check:
   - `/posts/bff-hide-the-token/` shows "By Arsen Saladikhanov" linking to `/authors/arsen-saladikhanov/`.
   - `/authors/` lists the owner with his post count; his author page lists every published post by him.
   - `/disciplines/engineering/` lists the BFF posts; the filter row on `/posts/` marks "All" current and links to it.
   - Repeat in `/uk/…`.
3. A discipline with no post (for example `design`) has no page and no link in either language.

## 2. Build failures name the cause (SC-004)

For each case edit one file, run `npm run build`, expect failure with the message in [content-contract.md](contracts/content-contract.md), then revert:

- a post with `author: nobody`
- a post with `discipline: ops`
- a post whose en and uk files name different authors
- an author with only `index.en.md`
- a discipline with only an English label file
- an author link starting with `http://`
- an author photo without `photoAlt`
- delete the owner's author folder while posts still name him

## 3. New discipline with no code change (US3 scenario 6)

Add `src/content/disciplines/design.{en,uk}.md`, give one scratch post `discipline: design`, build: `/disciplines/design/` and `/uk/disciplines/design/` exist, the filter row shows it, the sitemap lists it. Revert.

## 4. Identity (US4, SC-002)

1. `grep -ril "personal blog" dist` returns nothing; check the Ukrainian wording with `grep -ril "особистий блог" dist`.
2. Home shows the tagline as the lead; the footer shows the tagline and still has the owner's LinkedIn, GitHub and email links; the language and theme controls are in the place the owner chose (T033) and no longer in the footer; the About iPod still has its Contact section.
3. Read the About copy in both languages: it is about the owner as builder of the platform and mentions the other authors.

## 5. SEO, feed, card (US5, SC-006)

1. `node scripts/check-seo.ts dist` passes.
2. Read the JSON-LD on a post, the author page and the home page; read `/rss.xml` for `dc:creator`; open `/og/bff-hide-the-token.png` and check the author name is visible and not clipped (also a Ukrainian post).
3. With a second scratch author and post, `check-seo` passes and credits each correctly (SC-006).

## 6. Guide (US6, SC-003)

1. `node --test tests/contribute-guide.test.ts` passes (the guide names every required field).
2. Read `/contribute/` and `/uk/contribute/`: required fields, review by the owner, CC BY, cross-posting, pull request steps. Give the page to someone who has not seen the repo and time how long it takes to list the files and fields (target under 2 minutes).

## 7. Quality gates (SC-007, SC-008)

- Lighthouse (mobile and desktop) on each new page type in both languages: all four categories 95 or higher, layout shift 0.
- Screenshots at 320, 768 and 1280 px, light and dark, en and uk, for the author page, authors index, discipline page, post with byline, home; check wrapping at 200% text size and the five-pill nav at 320 px.
- `node scripts/check-links.ts` passes; every URL listed before this feature still returns its page (compare against the previous sitemap).
- Keyboard pass: skip link, nav, filter row, byline link, focus ring visible.

## Known open gaps (to list in the results file, not hide)

Native review of Ukrainian copy, the exact CC BY wording and version, the confirmed repository URL for `site.repoUrl`, Lighthouse CI numbers (feature 006).
