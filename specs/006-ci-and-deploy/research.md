# Research: CI and Vercel deploy

Date: 2026-12-09. Sources are public documentation only. Facts marked *unverified* must be checked when the step is built (each has a task).

## R-01 Where do the checks run, and as how many jobs?

- **Decision**: one workflow `ci.yml` on `pull_request` and on `push` to `main`. Job `verify` runs types, tests, build, SEO, contrast, fonts and the link check on one build. Jobs `lighthouse-mobile` and `lighthouse-desktop` run in parallel, each on its own build of the site. Three jobs, three stable check names: `verify`, `lighthouse-mobile`, `lighthouse-desktop`.
- **Rationale**: the build takes about 1.3 seconds with no posts and about 10 seconds with three, so a second build costs nothing. Parallel Lighthouse jobs keep the wall time down (R-03). Stable names matter because the merge rule waits for these exact names (edge case in the spec).
- **Alternatives**: one job for everything (slower, and one failure hides the others); a job per check (more names to keep stable, more setup time per job).

## R-02 How is a link check done without a new dependency?

- **Decision**: write `scripts/check-links.ts`, in the same style as `scripts/check-seo.ts`. It reads every `.html` file in `dist/`, collects `href` and `src` values, and checks that each internal URL maps to a file in `dist/` (directory index, `.xml`, assets) and that each `#fragment` matches an `id` on the target page. External URLs are collected and, only with `--external`, checked with `fetch` and a 10 second timeout. External results are warnings and never change the exit code (FR-002). Pure parts (extracting links, resolving a URL to a file, matching ids) live in `src/lib/links.ts` with tests.
- **Rationale**: constitution V (boring, minimal dependencies); the site is static and small; a hand-written check matches the SEO check we already trust and gives page-and-link failure messages (SC-008).
- **Alternatives**: `lychee` (a Rust tool run through an action; fast and complete but a new third-party tool), `linkinator` (an npm dependency). Either is a fallback if the script proves too small. Both would need approval.

## R-03 Lighthouse in CI

- **Decision**: Lighthouse CI (`@lhci/cli`) run with `npx` at a pinned version, never added to `package.json`. Config in two files, mobile and desktop. `collect.staticDistDir: ./dist` (Lighthouse CI serves the build itself and finds every `.html` file), `numberOfRuns: 3`. `assert` lists, for every URL: `categories:seo` minScore 1, and `categories:performance`, `categories:accessibility`, `categories:best-practices` minScore 0.95, all level `error`, `aggregationMethod: median-run` inside each assertion's options. The desktop file sets the desktop preset in `collect.settings`. Report upload is off (no external storage, no token): the reports are kept as a workflow artifact.
- **Sources**: the official configuration reference says assertions are keyed by audit id, that `numberOfRuns` defaults to 3, that `median-run` uses the most representative run, and that `staticDistDir` makes Lighthouse CI serve the files.
- **Unverified**: (a) community reports that `median-run` falls back to optimistic behavior for category scores in version 0.14 (issue 1064), so the first task runs a deliberate failing assertion to see the real behavior; (b) the exact `desktop` preset syntax was found only in third-party examples, so it is checked against the installed version's reference; (c) the run time. Rough estimate: 18 pages x 3 runs x about 10 seconds is about 9 minutes per preset on one runner, which is close to the 10 minute limit (SC-002). The first task measures it. If it is too slow, shard by language (en and uk as separate jobs) or lower the runs for Ukrainian twins. The limit is a target, not a hard fact.
- **The 404 pages are not audited for SEO**: they carry `noindex` (spec FR-002), and Lighthouse's SEO category fails on a page that blocks indexing, so a SEO bar of 1.00 could never pass. Lighthouse gets an explicit list of URLs (every built page except the two 404 pages), not every file found in `dist/` (analysis A1). The 404 pages keep their own checks in `check-seo.ts`.
- **CI versus live**: Lighthouse CI serves `dist/` from a local static server, which differs from Vercel (compression, headers, HTTP version). CI scores guard against regressions; the live scores (task T031) are the ones to quote (analysis A6).
- **Skipped page types**: no post exists until the first real post, so no post page is audited. A small script `scripts/list-page-types.ts` writes the present and missing page types to the job summary, so a missing type shows as "skipped", never "passed" (FR-003).

## R-04 Release markers

- **Decision**: `googleapis/release-please-action` with the manifest config, release type `node`, in a workflow on `push` to `main`. Config in `release-please-config.json` and `.release-please-manifest.json` (starting version `0.0.0`, the current `package.json` value). Before 1.0.0, a `feat` raises the minor version and a `fix` the patch (`bump-minor-pre-major`, `bump-patch-for-minor-pre-major`). Tags look like `v0.1.0`. Changelog sections: Features, Bug fixes, Performance, Documentation; `chore`, `test`, `style`, `refactor` are hidden. Only `feat`, `fix`, `perf` and breaking changes open a release (FR-009).
- **Token**: the action opens the release pull request with a token from the repository secret `RELEASE_PLEASE_TOKEN`. The action's README says a personal access token is needed if CI checks must run on its pull requests, because the default `GITHUB_TOKEN` does not start workflows. This is the owner's decision A. The token is a fine-grained personal access token limited to this repository, with Contents and Pull requests read and write, and an expiry (the maximum GitHub allows, at most one year). Alternative not chosen: a GitHub App token (no personal token, but an app to create and keep).
- **Unverified**: the README text for the current major version was read through mirrors; the first task re-reads the official page before the workflow is written.

## R-05 Hosting on Vercel

- **Decision**: Vercel Git integration, set up in the Vercel dashboard by the owner (or by Claude with approval at that moment). No adapter, no build config: the Astro docs say a static Astro site needs none, and Vercel detects Astro. Every push to `main` is a production deployment; every pull request branch gets a preview deployment.
- **Trailing slash**: the site uses `trailingSlash: 'always'` and directory output. A `vercel.json` with `"trailingSlash": true` makes `/about` answer 308 to `/about/`, and leaves paths with a file extension (`/rss.xml`, `/sitemap.xml`) alone, per Vercel's configuration docs. This keeps one URL per page, as the canonical tags say.
- **Preview deployments**: Vercel sends `X-Robots-Tag: noindex` on deployments of non-production branches by default (not when a custom domain is attached to that branch, which we do not do). The page canonicals still say `https://notatki.dev` (the default site address), so a preview never claims to be the canonical page. The first preview is checked with `curl -I`.
- **www and the apex**: the owner wants the apex canonical and `www` redirecting to it. Vercel recommends the opposite, but supports it: in the Domains settings, `notatki.dev` is the production domain and `www.notatki.dev` is added with a redirect to the apex. HTTP goes to HTTPS automatically. DNS stays on Cloudflare in DNS-only mode, with the records that Vercel shows for the project. Those values are taken from the dashboard at that moment and never typed from memory.
- **Alternative not chosen**: deploy from a GitHub Action with the Vercel CLI and a deploy token (a second secret, more moving parts). The Git integration needs no secret in the repository.

## R-06 The merge rule

- **Decision**: a GitHub repository ruleset named `protect-main`, stored in the repository as `.github/rulesets/protect-main.json` for review, applied only after the owner's approval with `gh api` (create, then read back). Rules: targets `refs/heads/main`; require a pull request with 0 approving reviews (the owner works alone); require the status checks `verify`, `lighthouse-mobile` and `lighthouse-desktop`, with branches up to date; block force pushes and deletion; no bypass actors, so it applies to the owner too. The ruleset is first created with enforcement `evaluate` (a dry run that only reports), checked, then switched to `active`.
- **Why a ruleset and not classic branch protection**: rulesets can be kept as a file, can be dry-run, and are the current GitHub mechanism. Both need repository admin rights, which the owner has.
- **Emergency**: with no bypass actor, the owner relaxes the rule in the repository settings for one merge and restores it right after (spec edge case). The steps are in the docs.
- **Unverified**: the JSON field names. The example I found came from memory, not the official page. The task reads the current REST reference for rulesets before writing the file, and the dry run catches mistakes.
- **A required check that never runs**: a pull request that changes no file the workflow cares about would still wait for the checks. The workflow has no path filter, so it always runs.

## R-07 Action versions and supply chain

- **Decision**: first-party actions (`actions/checkout`, `actions/setup-node`, `actions/upload-artifact`) pinned to a major tag; third-party actions (`googleapis/release-please-action`) pinned to a full commit SHA with the version in a comment. `permissions` are least-privilege per workflow (`contents: read` for CI; `contents: write` and `pull-requests: write` for the release workflow only). Node comes from `.nvmrc` through `node-version-file`. Dependencies install with `npm ci`, cached by the lock file. CI runs only on `pull_request` and `push` events (never `pull_request_target`), so a fork cannot reach the release token.
- **Versions** are looked up when the files are written (this plan does not guess numbers).

## R-08 Closing feature 005 T051

- **Decision**: a short guide `specs/006-ci-and-deploy/quickstart.md` lists the live checks. The owner (or Claude with approval) runs: Google's Rich Results Test or the Schema.org validator on the home, About and one post; the W3C feed validator on `/rss.xml` and `/uk/rss.xml`; Lighthouse performance on the live pages; share previews in the Facebook Sharing Debugger, the LinkedIn Post Inspector and Telegram (@WebpageBot refreshes the cache); and the sitemap submitted in Google Search Console. Only public URLs are sent. Results go to `review/us4/`. The post-specific checks wait for the first real post.
- **Search console**: ownership of the domain must be proven (a DNS TXT record on Cloudflare, or a file). That is a DNS change, so it needs approval like the other DNS steps.
