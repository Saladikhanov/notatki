---

description: "Task list for 006 CI and Vercel deploy"
---

# Tasks: CI and Vercel deploy

**Input**: Design documents from `/specs/006-ci-and-deploy/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: The pure link rules and the page-type list get `node:test` tests. The workflows are tested by real pull requests with deliberate failures (quickstart 3), and the merge rule by real attempts after it is switched on (quickstart 13).

**Organization**: Grouped by user story (US1 checks, P1; US2 hosting, P1; US3 releases, P2; US4 live-site checks, P3). The work order follows the plan, not the priority: US1 checks, US3 releases, US2 hosting, the merge rule, then US4. The merge rule finishes US1 (FR-005, SC-010) and comes late because it needs the checks to have run once and the owner's approval.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: the user story the task serves (US1 to US4)
- **GATE**: the task changes something outside the code (repository settings, a secret, hosting, DNS, a pull request on GitHub). Stop and ask the owner at that moment. Approval for one gate does not cover the next (FR-007).

## Rules for every task

- Nothing is added to `package.json` except scripts. Tools that run only in CI (`@lhci/cli` through `npx`, `googleapis/release-please-action`, GitHub's own actions) need the owner's approval first (T001) and are pinned (R-07).
- Read the official page before writing a file about a fact marked unverified in `research.md` (T002).
- No secret is ever printed, logged, committed or put in `dist/`. The only secret is `RELEASE_PLEASE_TOKEN` (T016).
- Never invent a DNS record, a version number or a commit SHA. Read them from the dashboard, the registry or the repository at that moment.
- Until the merge rule is active (T027), changes are pushed to `main` as before, and only when the owner asks. After it is active, work goes on a branch and a pull request (T028).
- Add no client JavaScript and change no page.
- After each phase: list changed files, run `npm test`, `npx astro check`, `npm run build` and the new checks, report real output, list gaps, stop at the review gate. Commit only when the owner asks.

---

## Phase 1: Setup

- [x] T001 GATE: Ask the owner to approve the tools in `plan.md` "Approvals needed" that step 1 and 2 use: `@lhci/cli` (via `npx`, CI only), `actions/checkout`, `actions/setup-node`, `actions/upload-artifact`, `googleapis/release-please-action`. Record the answer in `research.md`. Done 2026-12-09: the owner approved all three groups of tools (see `research.md` "Approvals").
- [x] T002 Check the unverified items against the official sources and write the findings into `research.md`: the current `release-please-action` README (token and checks on release pull requests, manifest options, `bootstrap-sha`), the Lighthouse CI configuration reference (`desktop` preset syntax, `median-run` for category scores), and the GitHub REST reference for rulesets (field names of `pull_request` and `required_status_checks`). Look up the current versions of the approved actions and `@lhci/cli` and record the exact versions to pin (commit SHA for third-party actions). Per R-03, R-04, R-06, R-07. Done 2026-12-09: findings and the pin list are in `research.md`. Three plan changes came out of it: `evaluate` mode is Enterprise-only (the ruleset is created `disabled` first); `bump-patch-for-minor-pre-major` must not be set; Lighthouse CI is run as `collect` then `assert`.

---

## Phase 2: Foundational (blocks US1)

- [x] T003 [P] Write `src/lib/links.ts`, the pure rules of the link check: collect `href` and `src` values from HTML text; classify internal, external and ignored (`mailto:`, `tel:`, `data:`, `javascript:`); resolve an internal URL to a file in `dist/` (directory index, `.xml`, assets, trailing slash, `/uk/` prefix); collect element ids; match a `#fragment` against the target page. Add `tests/links.test.ts` (broken link, valid directory link, asset, fragment that exists and one that does not, external ignored, query string, case). Per R-02 and FR-002.
- [x] T004 [P] Write `src/lib/page-types.ts` (list the page types present and missing from the file paths in `dist/`: home, posts list, guides, life, tags, About, post, in `en` and `uk`) and `tests/page-types.test.ts` (no posts gives "post" missing in both languages). Per FR-003 and R-03.

---

## Phase 3: User Story 1 - Every change is checked automatically (P1) MVP

**Goal**: every pull request and every push to `main` runs all checks, and a failure names the check and the file or page.

**Independent test**: a pull request with a deliberate error fails at the right check; a clean one passes.

- [x] T005 [US1] Write `scripts/check-links.ts`: read `dist/`, use `src/lib/links.ts`, print every broken internal link and anchor as `page: link (reason)`, exit 1 when there is one. With `--external`, also fetch each external URL with a 10 second timeout and print failures as warnings that never change the exit code. Per FR-002 and R-02.
- [x] T006 [P] [US1] Write `scripts/list-page-types.ts`: print the present and missing page types and, when `GITHUB_STEP_SUMMARY` is set, append them to the job summary as "audited" and "skipped". Per FR-003.
- [x] T007 [US1] Add `verify` (type check, tests, build, `check-seo`, `check-contrast`, `check-fonts`, `check-links`, in the order of `contracts/ci-checks.md`) and `check:links` to the `scripts` of `package.json`. Scripts only, no dependency. Per FR-013.
- [x] T008 [US1] Run `npm run verify` on a clean build and report the real output. Fix what it finds in the new scripts only; a finding in the site goes to the owner as a task. Add a deliberate broken link in a scratch copy and show that `check-links` fails and names the page and the link.
- [ ] T009 [US1] Write `lighthouserc.mobile.json` and `lighthouserc.desktop.json` per `contracts/ci-checks.md` and R-03. Give Lighthouse an explicit list of full `http://localhost/...` URLs with `staticDistDir` (allowed together, per the official page), not every file found in `dist/`: the two 404 pages carry `noindex`, so their SEO score can never be 1.00 and would block every merge (analysis A1). Generate the list from `scripts/list-page-types.ts` (every built page except the 404 pages) or keep a short list in the config, and say which in R-03. (`staticDistDir: ./dist`, `numberOfRuns: 3`, SEO minScore 1, the other three 0.95, level `error`, `median-run` inside each assertion, no upload). Run both locally with the pinned `@lhci/cli` 0.16.1 through `npx`, with `lhci collect` then `lhci assert` (not `autorun`: there is no "no upload" target). Check that the desktop report really has the desktop form factor. Prove with a deliberate bar of 1.0 on performance that a miss fails and names the page and category (this settles the `median-run` question). Record the real time per page and the estimated CI time per job, and note that this local static server differs from Vercel (compression, headers), so the live scores in T031 may differ (analysis A6).
- [ ] T010 [US1] If the estimate in T009 is over 10 minutes for one job, shard the Lighthouse jobs by language or lower the runs on the Ukrainian twins, and record the choice and the reason in `research.md` R-03. Otherwise record that no change is needed. If the jobs are split, the check names change: update `contracts/ci-checks.md`, `contracts/merge-rule.md`, `.github/rulesets/protect-main.json` (T026) and `docs/ci.md` in the same change, so the merge rule never waits for a name that does not exist (analysis A2). Per SC-002.
- [ ] T011 [US1] Write `.github/workflows/ci.yml` per `contracts/ci-checks.md`: triggers `pull_request` and `push` to `main`, no path filter, `concurrency` cancelling an older run of the same pull request, `permissions: contents: read`, Node from `.nvmrc`, `npm ci` cached by the lock file, jobs `verify`, `lighthouse-mobile`, `lighthouse-desktop`, report artifacts, pinned actions (T002). Check the YAML parses; no secret is read. Per FR-001, FR-003, FR-004, R-01, R-07.
- [ ] T012 [US1] GATE: With the owner's go-ahead, push `ci.yml` to `main` and watch the first real run (`gh run watch`). Report the real result and the real run time per job. If a job fails for a reason in the workflow, fix and push again.
- [ ] T013 [US1] GATE: With the owner's go-ahead, test the failure paths with real pull requests (quickstart 3), one branch per case, closed without merging: a type error, a failing test, a page with no description, a broken internal link, and a page below a Lighthouse bar (for example add a render-blocking script to one page, or remove an `alt` from one image). Report which check failed and what message named the file or page (SC-001, SC-008). Delete the branches after.
- [ ] T014 [P] [US1] Write `docs/ci.md` and a short README section: what each check is, the exact names the merge rule waits for (`verify`, `lighthouse-mobile`, `lighthouse-desktop`, or the new names if T010 splits them), how to run each by hand (`npm run verify`, the `npx` line for Lighthouse), how a failure reads, how a release happens, the merge rule and the emergency relaxation (relax for one merge, restore at once, note it in the pull request), and a placeholder line for the release token expiry (filled in T016). Per FR-014.
- [ ] T015 [US1] Review gate: write `review/us1/README.md` (T008, T009, T012 and T013 results, real run times, gaps) and stop.

---

## Phase 4: User Story 3 - Releases are marked and listed (P2)

**Goal**: a release pull request with a version bump and changelog appears from Conventional Commits, its checks start by themselves, and merging it tags the version.

**Independent test**: a `feat:` commit on `main` opens a release pull request; merging it creates the tag.

- [ ] T016 [US3] GATE: Ask the owner to create the fine-grained personal access token (this repository only; Contents and Pull requests read and write; the longest expiry GitHub allows) and to store it as the repository secret `RELEASE_PLEASE_TOKEN` (the owner's own hands, or `gh secret set` with the owner's approval and the value passed through the owner's own terminal, never through this conversation). Record only the expiry date in `docs/ci.md`. Never print or log the token. Per FR-007, FR-009.
- [ ] T017 [US3] Write `release-please-config.json` and `.release-please-manifest.json` per `contracts/release.md`: release type `node`, version `0.0.0`, `bump-minor-pre-major` only (breaking changes raise the minor version before 1.0; do not set `bump-patch-for-minor-pre-major`, which would make `feat` raise only the patch), tag `v<version>`, changelog sections and hidden types. Ask the owner whether the first changelog should list the whole history or start from now, and set `bootstrap-sha` to match (default: start from now). Per R-04 and FR-009.
- [ ] T018 [US3] Write `.github/workflows/release-please.yml`: trigger `push` to `main`, `permissions: contents: write, pull-requests: write`, the pinned action with `token: ${{ secrets.RELEASE_PLEASE_TOKEN }}`. No other secret. Per FR-009, FR-010, R-07.
- [ ] T019 [US3] GATE: With the owner's go-ahead, verify quickstart 7 to 9: merge a `feat:` change and confirm a release pull request appears within 5 minutes with a minor bump and the line in the changelog, and that its three checks start by themselves; merge only `docs:` changes and confirm no new release pull request; merge the release pull request and confirm the tag and release entry, and that the live site did not change because of it. Report real output (SC-006).
- [ ] T020 [US3] Review gate: write `review/us3/README.md` with results and gaps, and stop.

---

## Phase 5: User Story 2 - The site is live on notatki.dev (P1)

**Goal**: `https://notatki.dev` serves the current site, `www` and `http` redirect to the HTTPS apex, and each push to `main` updates it.

**Independent test**: after the owner approves, push a visible change to `main` and see it on the apex.

- [ ] T021 [US2] Write `vercel.json` with `{ "trailingSlash": true }` and nothing else. Confirm with the owner that `PUBLIC_SITE_URL` stays unset in Vercel. Per R-05 and FR-008.
- [ ] T022 [US2] GATE: Ask the owner whether to go live before the first real post (the live site would show an empty posts list and no post pages). If yes, the owner connects the repository to Vercel in the Vercel dashboard (Git integration, framework detected as Astro, no override), or approves Claude doing it. Record the result.
- [ ] T023 [US2] GATE: With the owner's approval for this step only, add the domain: `notatki.dev` as the production domain and `www.notatki.dev` redirecting to it, in the Vercel dashboard; then list the DNS records that Vercel shows and set them on Cloudflare in DNS-only mode (the owner, or Claude with approval; values copied from the dashboard, never typed from memory). Wait until both addresses answer over HTTPS. Per FR-006.
- [ ] T024 [US2] Run the checks in `contracts/deploy.md` and report real output: `curl -I` for the apex, `www` with a path, `http`, `/about` without the slash, `/rss.xml`, `/sitemap.xml`, `/robots.txt`; a preview URL for `X-Robots-Tag: noindex`; `grep` the served pages and `dist/` for `localhost` and for a preview address. Time a push to `main` until it shows live (SC-003, SC-004, SC-005).
- [ ] T025 [US2] Review gate: write `review/us2/README.md` with results and gaps, and stop.

---

## Phase 6: The merge rule (finishes US1)

**Goal**: a change reaches `main` only through a pull request whose checks pass, and Claude works that way too.

- [ ] T026 [US1] Read the current GitHub REST reference for rulesets and write `.github/rulesets/protect-main.json` per `contracts/merge-rule.md` (target `main`, pull request required with 0 approving reviews, required checks `verify`, `lighthouse-mobile` and `lighthouse-desktop` with the branch up to date, block force push and deletion, no bypass actors). Per FR-005 and R-06.
- [ ] T027 [US1] GATE: With the owner's approval for repository settings, create the ruleset with enforcement `disabled` (`evaluate` is Enterprise-only), read it back with `gh api`, and report what it will enforce. Then, with a second go-ahead, set it to `active` and test (quickstart 13): a pull request with a failed check cannot merge, a direct push to `main` is refused, a green pull request merges and appears live within 5 minutes. Report real output (SC-010).
- [ ] T028 [US1] Ask the owner before changing `CLAUDE.md`, then update it and the project memory: from now on Claude works on a branch and opens a pull request and never pushes to `main`; the three check names; the release flow. Per the spec Assumptions.

---

## Phase 7: User Story 4 - The checks that need the live site (P3)

**Goal**: the external checks run on the live site, with recorded output, and feature 005 @@T052@@ is closed.

**Independent test**: each external check has a result in `review/us4/`.

- [ ] T029 [P] [US4] Run an external structured-data validator on the live home and About pages (a post later, T034) and save the output in `review/us4/`. Only public URLs are sent. Each failure becomes a task. Per FR-011 and SC-007.
- [ ] T030 [P] [US4] Run the W3C feed validator on `/rss.xml` and `/uk/rss.xml` and save the output.
- [ ] T031 [P] [US4] Run Lighthouse performance (and the other categories) on the live pages, mobile and desktop, for every page type that exists, and save the scores. Any page below the bar becomes a task.
- [ ] T032 [P] [US4] Share previews of the home page and About in the Facebook Sharing Debugger, the LinkedIn Post Inspector and Telegram (refresh the Telegram cache with @WebpageBot). The owner runs these in a browser or approves Claude doing it; save what each shows. The text must describe a software engineering blog (SC-008).
- [ ] T033 [US4] GATE: With the owner's approval for a DNS change, prove the domain to Google Search Console (a TXT record on Cloudflare from the console, or a file), then submit `https://notatki.dev/sitemap.xml`. Record the console's answer.
- [ ] T034 [US4] Write `review/us4/README.md` with every result and gap. Mark feature 005 @@T052@@ done in `specs/005-seo-and-sharing/tasks.md` for the parts that ran; the post-specific parts (a post in the structured-data validator, a post share preview, the post feed entry) are left open until the first real post exists, and then run.

---

## Phase 8: Polish and cross-cutting

- [ ] T035 Run the full `quickstart.md` and write `review/quickstart-results.md` with real output. List every gap. Include SC-009: compare the JavaScript in `dist/_astro` with the 16,210 bytes in one file measured on 2026-12-09, and `grep` `dist/` for `RELEASE_PLEASE_TOKEN` and for tracker hosts (analysis A3).
- [ ] T036 Update `CLAUDE.md` (feature 006 status, the check names, the deploy and release facts; keep the open question about comments) and the project memory. Ask the owner before saving changes to `CLAUDE.md`. Mark `spec.md` status.
- [ ] T037 Run `/speckit-converge` and handle what it appends.

---

## Dependencies and order

- T001 and T002 first. T003 and T004 can run together. US1 (T005 to T015) needs T003, T004 and the approvals of T001.
- T009 needs T002 (pinned version and syntax). T011 needs T007, T009 and T010. T012 needs T011. T013 needs T012.
- US3 (T016 to T020) needs T012 (checks exist, so the release pull request has something to run) and T001. T019 needs T016, T017 and T018.
- US2 (T021 to T025) is independent of US3 but follows US1 so the first deploy is already checked. T023 needs T022. T024 needs T023.
- The merge rule (T026 to T028) needs T012 (the three check names have run once) and should come after T019 so the release pull request is tested under the rule too (re-test one release pull request after T027).
- US4 (T029 to T034) needs T024. T029 to T032 run together. T033 needs T024 and its own approval.
- T035 to T037 come last.

### Parallel examples

- Foundational: T003 and T004 together.
- US1: T006 and T014 can run beside T005 and T007 to T010.
- US4: T029, T030, T031 and T032 together.

## Implementation strategy

MVP is Phases 1 to 3: the checks run on every push and pull request, and a failure is clear. Then releases, then hosting, then the merge rule that turns the checks from a signal into a gate, then the live-site checks. Stop at each review gate and at each GATE task for the owner.
