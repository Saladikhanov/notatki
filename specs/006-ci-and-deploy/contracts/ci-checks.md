# Contract: the checks

Workflow `ci.yml`. Triggers: `pull_request`, and `push` to `main`. No path filter. `concurrency` cancels an older run of the same pull request. `permissions: contents: read`. Node from `.nvmrc`. No secret is read.

| Check name (job) | Steps, in order | Fails when |
|---|---|---|
| `verify` | `npm ci`; `astro check`; `npm test`; `astro build`; `node scripts/check-seo.ts`; `node scripts/check-contrast.ts`; `node scripts/check-fonts.ts`; `node scripts/check-links.ts` | any step exits non-zero. The message names the step; each script already names the file or page |
| `lighthouse-mobile` | `npm ci`; `astro build`; `node scripts/list-page-types.ts` (writes the job summary); `npx @lhci/cli@<pinned> autorun --config=lighthouserc.mobile.json`; upload the reports as an artifact | SEO under 1.00, or performance, accessibility or best practices under 0.95, on the median run of any built page; the message names the page and the category |
| `lighthouse-desktop` | the same with `lighthouserc.desktop.json` | the same |

- A page type with no built page is listed as skipped in the job summary and does not fail the run.
- External links are checked only by `node scripts/check-links.ts --external`, run by hand or in a non-required step that never fails the job.
- `npm run verify` runs the `verify` steps on the owner's machine in the same order (FR-013). Lighthouse runs by hand with the `npx` line from `docs/ci.md`.
- Check names are part of this contract and of the merge rule. Renaming one is a change to both.
