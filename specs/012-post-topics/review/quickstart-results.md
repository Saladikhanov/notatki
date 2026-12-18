# Quickstart results: Post topics (012)

## Baseline (T002, 2026-12-18, before any change)

`npm run verify` on `feat/012-post-topics` (from main at e98e3d2): exit 0.
- `astro check`: 171 files, 0 errors.
- `npm test`: 229 tests, 229 pass, 0 fail.
- Build, `check-seo`, `check-contrast`, `check-fonts`: OK.
- `check-links`: 88 pages, no broken internal links or anchors, 36 external links not checked.

## Constitution (T003)

Amended to 1.6.0 through `/speckit-constitution` (MINOR): the Engineering Standards name `topics` in place of `discipline`, and "Authors and topics are content".

## T020: topic links on the post page (frontend-design, 2026-12-18)

- Placement: the slot of the former discipline link in the meta line, after the type and before the reading time.
- Grouping: the topics are one item of the line (`span.meta__topics`). The line's gap separates fields; " · " separates topics inside the group (spec R7). The separator is `aria-hidden`.
- States: the links reuse `.meta a` (underline, hover tint, 3px focus ring from `base.css`, 44px target). No new CSS rule.
- Wrapping at 320px: the group is inline text without `nowrap`, so it moves to its own line and can wrap between topics.
- Option for the owner: the `frontend-design` skill lists middle-dot meta strings as a template default. The spec asks for " · ", so it is kept; a comma ("Frontend, Architecture, Design") is the alternative.

## Slice 1 (2026-12-18)

`npm run verify`: exit 0.
- `astro check`: 0 errors.
- `npm test`: 234 tests, 234 pass, 0 fail.
- `check-seo`: 96 HTML pages (2 of them 404 pages), passed.
- `check-contrast`, `check-fonts`: OK.
- `check-links`: 96 pages, no broken internal links or anchors, 36 external links not checked.

Quickstart:
- Step 1 (verify): green, as above.
- Step 2 (topic pages): `dist/topics/` and `dist/uk/topics/` hold `ai architecture backend design frontend qa`. `/topics/ai/` and `/topics/qa/` both list the two AI posts. Row on `/posts/`: All, Architecture, Backend, Frontend, AI, QA, Design (count, then label). `dist/disciplines/` does not exist yet (redirects come in slice 2).
- Step 3 (post page): the atomic design post shows Frontend · Architecture · Design, each a link to its topic page.
- Step 5 (build failures): covered by unit tests in `tests/posts.test.ts` (unknown, missing, repeated, four topics, different order, leftover `discipline`, life post without topics passes). Not yet run as real builds with edited files.
- Home: `/uk/` has the heading «Теми» and the row without "All".

Change to the plan: T024 to T026 (contributor guide and its test) moved into slice 1, because the guide test checks every schema field.

## Slice 2 (2026-12-18)

`npm run verify`: exit 0.
- `astro check`: 0 errors.
- `npm test`: 235 tests, 235 pass, 0 fail (one new `articleSection` test).
- `check-seo`: 100 HTML pages (2 of them 404 pages, 4 redirect pages), passed.
- `check-contrast`, `check-fonts`: OK.
- `check-links`: 100 pages, no broken internal links or anchors, 36 external links not checked. No change was needed (T033).

T031, Astro's built-in redirect page (`dist/disciplines/qa/index.html`):
`<meta http-equiv="refresh" content="0;url=/topics/qa/">`, `<meta name="robots" content="noindex">`, `<link rel="canonical" href="https://notatki.dev/topics/qa/">` and a visible link to the target. `noindex` is present, so `experimental.redirectPage` is not needed.

Quickstart:
- Step 4 (redirects): exactly four redirect files: `disciplines/engineering/`, `disciplines/qa/`, `uk/disciplines/engineering/`, `uk/disciplines/qa/`. Targets `/posts/`, `/topics/qa/`, `/uk/posts/`, `/uk/topics/qa/`. The sitemap lists no `/disciplines/` address.
- Step 7 (structured data): `"articleSection": ["AI", "QA"]` on the AI model post; `["Фронтенд", "Архітектура", "Дизайн"]` on the Ukrainian atomic design post; `"Frontend"` (a string) on the server state post.

`check-seo` negative test on a scratch copy of `dist` (four edits): it reported the wrong redirect target, the missing `noindex`, the `articleSection` order that differs from the topic links, and the `/disciplines/` address in the sitemap.

## Slice 3 (2026-12-18)

`npm run verify` (clean tree, after the scratch runs): exit 0. `astro check` 0 errors; 235 tests, 235 pass; `check-seo` 100 HTML pages (2 of them 404 pages, 4 redirect pages); contrast and fonts OK; `check-links` 100 pages, no broken links.

Docs and skills: `write-post` (propose 1 to 3 topics, author confirms; same order in both files), `review-post` (checks `topics`), `CLAUDE.md` (content rules, decision of 2026-12-18, status of 012). `frontend-design` mentions only the word "disciplined", so it needed no change (T029). The contributor guide was done in slice 1.

### Step 5: build failures (real builds, one edit at a time on `server-state-tanstack-query-redux`)

| Change | Build | Message |
|---|---|---|
| `topics: [unknown]` | exit 1 | `…/index.en.mdx: topic "unknown" does not exist. Defined topics: ai, architecture, backend, design, frontend, management, mobile, qa.` |
| no `topics` | exit 1 | `…/index.en.mdx: topics are missing. Defined topics: … Only a post tagged life may leave them out.` |
| `topics: [ai, ai]` | exit 1 | `…/index.en.mdx: topic "ai" is listed twice.` |
| four topics | exit 1 | `…/index.en.mdx: 4 topics. Use 1 to 3.` |
| en `[ai, qa]`, uk `[qa, ai]` | exit 1 | `"server-state-tanstack-query-redux" differs in topics: …index.en.mdx, …index.uk.mdx. Use the same topics in the same order.` |
| `discipline: qa` left in | exit 1 | `…/index.en.mdx: "discipline" is replaced by "topics". Use topics: [qa].` |

Note: the first attempt restored the post with `git checkout`, which put back the committed `discipline: engineering` and invalidated cases 2 to 6. The migration was re-applied and all six cases were run again, restoring from a backup copy. The table above is the second run.

### Step 6: a new topic with no code change (SC-006)

Added `src/content/topics/scratch.{en,uk}.md` and `scratch` as a second topic of the server state post. `npm run build`: exit 0; `dist/topics/scratch/` and `dist/uk/topics/scratch/` exist; the row on `/posts/` shows "Scratch" and on `/uk/posts/` «Чернетка». All scratch changes removed; the post has `topics: [frontend]` again.

### Step 8: UI audit (T035, `web-design-guidelines`, code review)

Pass. Links only; global `:focus-visible` 3px ring; 44px targets (`--target-min`); hover tint; `aria-current="page"` on the current item; headings with `text-wrap: balance`; no script, no `transition: all`. Two minor notes, not fixed:
- The topic links in the post meta line have no visible or spoken "Topics" label (the discipline link had the same gap).
- `.meta a` has no `overflow-wrap`; a label near the 40-character limit could overflow at 320px. Today's longest label ("Мобільна розробка") fits.

### Step 8: Lighthouse (T036, 2026-12-18)

The `chrome-devtools` MCP server could not start (browser profile already in use), so the owner approved a one-off `npx lighthouse@12` run (not added to the project), headless Chrome, against `astro preview` of the verified build.

| Page | Device | Performance | Accessibility | Best practices | SEO | CLS | LCP |
|---|---|---|---|---|---|---|---|
| `/posts/` | mobile | 100 | 100 | 100 | 100 | 0 | 1666 ms |
| `/posts/` | desktop | 100 | 100 | 100 | 100 | 0 | 372 ms |
| `/topics/ai/` | mobile | 100 | 100 | 100 | 100 | 0 | 1654 ms |
| `/topics/ai/` | desktop | 100 | 100 | 100 | 100 | 0 | 366 ms |
| `/posts/atomic-design-system/` | mobile | 99 | 100 | 100 | 100 | 0 | 1804 ms |
| `/posts/atomic-design-system/` | desktop | 100 | 100 | 100 | 100 | 0 | 406 ms |

Scripts: none on `/posts/` and `/topics/ai/`. The post page loads its existing scripts (code copy and the PostPage script, both in `main` before this feature); feature 012 adds no `<script>`. The only low audits are render-blocking CSS insights, the same on every page type. The 320px overflow was not measured in a browser.

### Open gaps

- Redirects are meta-refresh pages without an HTTP status; a host redirect needs owner approval.
- Remove the Sync Impact Report comment at the top of `.specify/memory/constitution.md` before the commit.

### T038: Ukrainian review (2026-12-18)

The owner approved the Ukrainian topic labels and descriptions, the row heading «Теми» and the home line. The AI topic keeps the label "AI" in Ukrainian (not «ШІ»).
