# Implementation Plan: CI and Vercel deploy

**Branch**: `006-ci-and-deploy` | **Date**: 2026-12-09 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/006-ci-and-deploy/spec.md`

## Summary

Make every change checked and every green change live. A workflow runs the existing checks (types, tests, build, SEO, contrast, fonts) plus a new hand-written internal link check and Lighthouse CI, on every pull request and on pushes to `main`. A repository ruleset (applied only with the owner's approval) lets a change reach `main` only through a pull request whose checks pass. Vercel's Git integration deploys each merge to `notatki.dev`, with `www` redirecting to the apex. release-please opens a release pull request from Conventional Commits, using a personal access token so its checks start by themselves. A short guide then lists the live-site checks that close feature 005 T051. No site code changes and no client JavaScript.

## Technical Context

**Language/Version**: TypeScript scripts on Node 22 (`.nvmrc`, `engines >=22.23.4`); GitHub Actions YAML; JSON config. Astro 7.4.14 static output stays as is.

**Primary Dependencies**: none added to `package.json`. Tools used only inside the repository run: `actions/checkout`, `actions/setup-node`, `actions/upload-artifact` (GitHub's own), `googleapis/release-please-action`, `@lhci/cli` through `npx` at a pinned version. All need the owner's approval first (constitution V; see Approvals).

**Storage**: files in the repository; one repository secret (`RELEASE_PLEASE_TOKEN`)

**Testing**: `node --test` for the pure link logic (`src/lib/links.ts`); the workflows are tested by real pull requests with deliberate failures (quickstart 3); the merge rule is tested with real attempts after it is switched on (quickstart 13)

**Target Platform**: GitHub Actions (Ubuntu runner) and Vercel static hosting

**Project Type**: single Astro project; this feature is repository and hosting configuration

**Performance Goals**: a check run under 10 minutes (SC-002, a target to measure, see R-03); a merge live within 5 minutes (SC-003)

**Constraints**: no check needs a secret; the release token is the only secret; no `localhost` or preview address in any built file; no new client script; Lighthouse bars SEO 100 and the other three 95

**Scale/Scope**: 12 pages today (both languages), tens later; 3 required checks; 2 workflows

## Constitution Check

| Principle | Result |
|---|---|
| I. Zero-JS, fast, accessible | Pass. No page or script changes. Lighthouse in CI enforces the 95 bar and the SEO 100 bar the constitution and the 005 spec set. |
| II. Bilingual | Pass. Every check covers both languages; the link check and Lighthouse run on `en` and `uk` pages; the redirect keeps `/uk/` paths. |
| III. Honest content and facts | Pass. No personal fact is added. The site address stays in the one config value. The footer's Lighthouse claim can now be backed by recorded CI output. No tracker: Vercel analytics and Speed Insights stay off. |
| IV. Crafted design | Not touched. |
| V. Minimal dependencies | Pass, with approvals needed. Nothing enters `package.json`. The link check is hand-written (R-02) to avoid a package. Third-party tools (`release-please-action`, `@lhci/cli`) run only in CI and are listed under Approvals. |
| Engineering standards | CI as GitHub Actions: typecheck, build, Lighthouse CI, link check; release-please; both approved in `CLAUDE.md` (2026-12-07). A commit message check stays out of scope. |
| Workflow | Follows the spec. After this feature, work goes through branches and pull requests (spec, decision B). |

No violation. The complexity table is empty. Re-checked after design: same result.

## Project Structure

### Documentation (this feature)

```text
specs/006-ci-and-deploy/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── ci-checks.md
│   ├── release.md
│   ├── merge-rule.md
│   └── deploy.md
├── checklists/requirements.md
├── review/                # filled while building
└── tasks.md               # from /speckit-tasks
```

### Source code (repository root)

```text
.github/
├── workflows/ci.yml                 # verify, lighthouse-mobile, lighthouse-desktop
├── workflows/release-please.yml
└── rulesets/protect-main.json       # kept for review; applied only after approval
release-please-config.json
.release-please-manifest.json
lighthouserc.mobile.json
lighthouserc.desktop.json
vercel.json                          # { "trailingSlash": true }
CHANGELOG.md                         # written by the release tool
docs/ci.md                           # FR-014; README links to it
package.json                         # scripts only: verify, check:links
scripts/
├── check-links.ts
└── list-page-types.ts
src/lib/links.ts                     # pure link and anchor rules
tests/links.test.ts
```

**Structure decision**: checks stay as plain scripts the owner can run by hand (FR-013); the workflow only calls them. The workflow files hold no logic beyond ordering and caching.

## Order of work and approval gates

1. **US1, checks** (code only, no approval): `scripts/check-links.ts` with tests, `scripts/list-page-types.ts`, the `verify` script, the Lighthouse configs, `ci.yml`. Measure the real run time and tune (R-03). Pushed straight to `main` while the merge rule does not exist yet.
2. **US3, releases**: the owner approves the tools and creates the token; then `release-please.yml` and its config. **Gate: token.**
3. **US2, hosting**: `vercel.json`. The owner approves; Vercel and the domain are connected; the checks in `contracts/deploy.md` run. **Gate: Vercel and domain.** Note: with no posts the live site has an empty feed and no post pages. The owner decides at approval time whether to go live before the first real post (spec, edge cases).
4. **Merge rule**: after `ci.yml` has run at least once, so the three check names exist. Ruleset created `disabled` (GitHub's dry-run mode `evaluate` is Enterprise-only), read back, then set `active` with a second go-ahead; the one-line command to disable it again is in the docs. **Gate: repository settings.** From then on Claude works on a branch and opens a pull request, never pushing to `main`; `CLAUDE.md` and the project memory are updated in the same change.
5. **US4, live checks**: after the first deploy; the post-specific parts wait for the first real post. Closes 005 T051.

## Approvals needed from the owner (each at its moment)

| What | Why | When |
|---|---|---|
| `@lhci/cli` (via `npx`, CI only), pinned version | Lighthouse CI | before step 1 ends |
| `googleapis/release-please-action` v5.0.1, pinned by SHA | release markers (approved 2026-12-07) | before step 2 |
| `actions/checkout`, `actions/setup-node`, `actions/upload-artifact` | GitHub's own actions | before step 1 |
| The personal access token and storing it as a secret | release pull request checks (decision A) | step 2 |
| Connect Vercel; add `notatki.dev` and `www`; DNS records on Cloudflare | hosting | step 3 |
| Apply the ruleset (created `disabled`, then `active`) | merge rule | step 4 |
| A DNS TXT record or file to prove the domain to the search console | sitemap submission | step 5 |

## Risks

- **Lighthouse run time**: the 10 minute limit may not hold with 3 runs per page. First task measures it; fallback is sharding by language (R-03).
- **Lighthouse noise on shared runners**: mitigated by the median of 3 runs. If scores still flip, the first response is a repeat run, not a lower bar.
- **Token expiry**: the release workflow stops working quietly if it is not watched. The expiry date is in the docs and the failed run is visible (spec edge case).
- **Ruleset**: the field names are now read from GitHub's reference (R-06). There is no dry-run on a non-Enterprise repository, so a wrong check name could block merges once the rule is active; the owner (a repository admin) can set it back to `disabled` at once. The exact check-run name is read from a real run before the rule is written (T012).
- **Preview and the empty site**: previews and the live site show an empty posts list until the first real post.
- **Unverified items** (R-03, R-04, R-06) each have a task that checks the official source before the file is written.
