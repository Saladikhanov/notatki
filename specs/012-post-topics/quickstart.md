# Quickstart: validate post topics (012)

Prerequisites: `npm ci`, then work from the repository root.

## 1. Full check

```bash
npm run verify
```

Expected: `astro check` 0 errors, all tests pass, build passes, SEO, contrast, fonts and link checks pass.

## 2. Topic pages and the row

```bash
npm run build
ls dist/topics dist/uk/topics
```

Expected: `ai architecture backend design frontend qa` in both languages. No `management` or `mobile` (no posts yet).

Open `dist/posts/index.html`: the row reads "All", then the live topics by post count. Open `dist/topics/ai/index.html`: it lists the two AI posts. Open `dist/topics/qa/index.html`: it lists the same two posts.

## 3. Post page

Open `dist/posts/atomic-design-system/index.html`: it shows three topic links (Frontend, Architecture, Design) that point to `/topics/frontend/`, `/topics/architecture/` and `/topics/design/`.

## 4. Redirects

```bash
grep -l 'http-equiv="refresh"' dist/disciplines/*/index.html dist/uk/disciplines/*/index.html
```

Expected: exactly four files (`engineering` and `qa`, both languages). Each targets the address in the contract and has `noindex`. `grep disciplines dist/sitemap.xml` finds nothing.

## 5. Build failures (run each, then undo)

| Change in one post | Expected build message names |
|---|---|
| `topics: [unknown]` | the post, "unknown", the defined topics |
| remove `topics` (not a life post) | the post |
| `topics: [ai, ai]` | the post, the repeated id |
| four topics | the post, the limit of 3 |
| different order in en and uk | both files |
| `discipline: qa` left in | the post, "use topics" |

## 6. A new topic with no code change (SC-006)

1. Add `src/content/topics/scratch.en.md` and `scratch.uk.md` (label and description).
2. Add `scratch` as a second topic to `src/content/posts/server-state-tanstack-query-redux/index.en.mdx` and `index.uk.mdx` (same position in both files).
3. Run `npm run build`. Expected: `dist/topics/scratch/` and `dist/uk/topics/scratch/` exist, and the row shows "Scratch".
4. Remove every scratch change. Run `git status` and check that it is clean.

## 7. Structured data

In `dist/posts/choosing-an-ai-model-eight-models/index.html`, the `BlogPosting` JSON-LD has `"articleSection": ["AI", "QA"]`.

## 8. UI audit and Lighthouse

Run the `web-design-guidelines` audit on the list page, a topic page and a post page (focus ring, 44px targets, current item marked, wrapping at 320px). Run Lighthouse on `/posts/`, `/topics/ai/` and `/posts/atomic-design-system/`: each category scores 95 or above, and no page loads a script added by this feature.
