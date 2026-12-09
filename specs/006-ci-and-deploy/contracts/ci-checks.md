# Contract: the checks

Workflow `ci.yml`. Triggers: `pull_request`, and `push` to `main`. No path filter. `concurrency` cancels an older run of the same pull request. `permissions: contents: read`. Node from `.nvmrc`. No secret is read.

| Check name (job) | Steps, in order | Fails when |
|---|---|---|
| `verify` | `npm ci`; `astro check`; `npm test`; `astro build`; `node scripts/check-seo.ts`; `node scripts/check-contrast.ts`; `node scripts/check-fonts.ts`; `node scripts/check-links.ts` | any step exits non-zero. The message names the step; each script already names the file or page |
| `lighthouse-mobile` | `npm ci`; `astro build`; `node scripts/list-page-types.ts` (writes the job summary); `npx @lhci/cli@0.16.1 collect --config=lighthouserc.mobile.json`, then `... assert --config=lighthouserc.mobile.json` (no `upload` step: Lighthouse CI has no "no upload" target, and the default would look for a server); upload `.lighthouseci/` as an artifact | SEO under 1.00, or performance, accessibility or best practices under 0.95, on the median run of any built page; the message names the page and the category |
| `lighthouse-desktop` | the same with `lighthouserc.desktop.json` | the same |

- Lighthouse audits an explicit list of URLs: every built page except the two 404 pages (they are `noindex`, so their SEO score cannot be 1.00). The 404 pages are covered by `check-seo.ts`.
- A page type with no built page is listed as skipped in the job summary and does not fail the run.
- External links are checked only by `node scripts/check-links.ts --external`, run by hand or in a non-required step that never fails the job.
- `npm run verify` runs the `verify` steps on the owner's machine in the same order (FR-013). Lighthouse runs by hand with the `npx` line from `docs/ci.md`.
- Check names are part of this contract and of the merge rule. Renaming or splitting one (for example sharding Lighthouse by language) is a change to this file, to `merge-rule.md`, to the ruleset file and to `docs/ci.md`, all in one change.
