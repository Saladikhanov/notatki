# Quickstart results: feature 011 (multi-author)

Date: 2026-12-10. Nothing is committed, deployed or published. Real output from this working tree.

## 1. Happy path

`npm run verify`: astro check 0 errors; 226 of 226 tests pass; 38 pages built; `check-seo` passed (38 HTML pages, 2 are 404); `check-contrast` and `check-fonts` passed; `check-links`: 38 pages, no broken internal links or anchors, 13 external links not checked.
Checked in the build: the BFF posts show "By Arsen Saladikhanov" linked to the author page; `/authors/` and the author page list the posts; `/disciplines/engineering/` exists in both languages; the discipline `design` (no post) has no page. Reviews with screenshots: `review/us1` to `review/us6`.

## 2. Build failures name the cause (SC-004), scratch copy, all exit 1

| Case | Message |
|------|---------|
| `author: nobody` | `Posts: bff-hide-the-token/index.en.mdx: author "nobody" does not exist. Defined authors: arsen-saladikhanov.` |
| `discipline: ops` | `... discipline "ops" does not exist. Defined disciplines: design, engineering, management, mobile, qa.` |
| en and uk name different authors | `Posts: "bff-hide-the-token" differs in author: ...index.en.mdx, ...index.uk.mdx` |
| author with only en | `Authors: "arsen-saladikhanov/index.uk.md" is missing. Every author needs en and uk.` |
| discipline with only en | `Disciplines: "engineering.uk.md" is missing. Every discipline needs en and uk.` |
| link with `http://` | `Authors: ...index.en.md: link "http://github.com/Saladikhanov" must start with https://.` |
| photo without `photoAlt` | `Authors: ...index.en.md: photo needs photoAlt of 1 to 120 characters.` |
| owner's author folder deleted | `Posts: bff-calls-inside-the-pod/index.en.mdx: author "arsen-saladikhanov" does not exist. Defined authors: none.` |

## 3. New discipline with no code change

A scratch copy with `design.{en,uk}.md` and one post using it: 40 pages built, `check-seo` passed, `/disciplines/design/` and `/uk/disciplines/design/` exist, the sitemap lists it, the filter row on `/posts/` links it. No code changed.

## 4. Identity (SC-002)

- "personal blog" in `dist`: 0 files. The Ukrainian pattern "особист": 1 file, `/uk/contribute/`, the phrase "особисті есеї" (personal essays), not a description of the site.
- No first-person UI strings outside About (checked in phase 6). The footer: tagline, Tags, Contribute, the owner's links, language link, theme button, "© 2026 Notatki".

## 5. SEO, feed, card (SC-006)

`check-seo` passed. JSON-LD, feeds and cards credit the post's own author; a scratch build with a second author and post credited each correctly (`review/us5`).

## 6. Guide (SC-003)

`tests/contribute-guide.test.ts`: 11 tests pass. Screenshots of `/contribute/` and `/uk/contribute/` at 320, 768 and 1280 px, light and dark: 0 of 12 overflow. Timing with a person who has not seen the repo: **not measured**.

## 7. Quality gates

- URLs (SC-008): all 28 URLs of the baseline sitemap are still in the sitemap (now 36).
- Screenshots and overflow: author, authors, discipline, post, home, about, contribute done in `review/us1` to `review/us6`.
- Lighthouse: **not run** (the DevTools MCP browser was unusable; the Lighthouse CI numbers come with feature 006).
- Keyboard pass: focus rules were checked in the slice audits; a full manual keyboard pass is **not done**.
- `docs/design.md`: the avatar tile and the filter row use existing tokens and rules; no change except the footer controls line (phase 6).

## Known open gaps

1. Native review of the Ukrainian copy (tagline, labels, About, guide).
2. ~~CC BY wording~~ confirmed by the owner on 2026-12-10: CC BY 4.0, code samples under the same licence. The marker is removed.
3. ~~`site.repoUrl`~~ confirmed and set by the owner on 2026-12-10: `https://github.com/Saladikhanov/notatki`.
4. Lighthouse CI numbers (feature 006), and the full manual keyboard pass.
5. The guide timing test (SC-003).
6. `WebSite` JSON-LD is on the home page only (contract says every page).

## Analyze and converge (T055)

Checked FR-001 to FR-019 and SC-001 to SC-008 against the built code, the tests and the results above. Every requirement has built work and a check, except these, which stay open on purpose:

- SC-003 (guide timing) and SC-007 / FR-016 (Lighthouse 95+): not measured. Task T049 stays unchecked.
- FR-010: the `WebSite` block is on the home page only.
- No critical or high finding. No constitution conflict: the constitution was amended to 1.5.0 first (principles II, III and V wording, frontmatter and approval rules), and no principle was removed.
