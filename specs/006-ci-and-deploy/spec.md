# Feature Specification: CI and Vercel deploy

**Feature Branch**: `006-ci-and-deploy`

**Created**: 2026-12-09

**Status**: Draft (clarified 2026-12-09)

**Input**: User description: "006 CI and Vercel deploy: GitHub Actions that run typecheck, tests, build, the SEO check, Lighthouse CI and a link check on every push and pull request; release-please (approved 2026-12-07) that opens a release PR with the version bump and CHANGELOG.md from Conventional Commits and tags on merge; and the Vercel deploy on push to main for notatki.dev (apex canonical, www redirects to it, DNS only on Cloudflare). Releases are markers only; Vercel still deploys every push to main. A commit message check (commitlint) needs separate approval and is out of scope. Connecting Vercel or the domain needs the owner's explicit approval at the time. Closes feature 005 task T051 (external validators, Lighthouse performance, share previews, sitemap submission after the first deploy)."

Scope: how a change travels from a commit to the live site, and how the owner knows it is safe. It covers the automatic checks on every change, the public deployment of `notatki.dev`, release markers with a changelog, and the checks that can only run on the live site (the open gap T051 of feature 005). The tools are given decisions from `CLAUDE.md`: GitHub Actions for checks and releases, release-please for release markers, Vercel for hosting. It does not cover a commit message check (needs a separate approval), analytics, comments, search or any page change.

## Clarifications

### Session 2026-12-09

- Q: Is release-please approved? → A: Yes, approved by the owner on 2026-12-07 (`CLAUDE.md`). A commit message check (commitlint) is not approved and is out of scope.
- Q: Where does the site live? → A: `https://notatki.dev` on Vercel. The apex is canonical and `www` redirects to it. DNS is on Cloudflare in DNS-only mode (domain bought 2026-12-09).
- Q: Do releases change how the site is deployed? → A: No. Releases are markers only. Vercel deploys every push to `main`.
- Q: May Claude connect Vercel or the domain? → A: Only with the owner's explicit approval at that moment (`CLAUDE.md`: "Do not deploy or connect Vercel or a domain without my approval").
- Q: Should a failing check stop a deploy to the live site? → A: Option B (owner, 2026-12-09, changed from an earlier "warn only" answer): yes. Changes reach `main` only through pull requests, and a pull request can merge only when all checks pass. Because Vercel deploys every push to `main`, only changes that passed the checks go live. The owner no longer pushes straight to `main`.
- Q: How does the automatically opened release pull request get its checks run, so it can merge under the merge rule? → A: Option A (owner, 2026-12-09): the release tool opens its pull request with a personal access token stored as a repository secret, so the checks start by themselves. The token is the only secret this feature adds. It is not a site secret (never in the built site) and no check needs it.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Every change is checked automatically (Priority: P1)

The owner pushes a commit or opens a pull request. Without any manual step, the repository runs the same checks the owner runs by hand: the type check, the unit tests, the production build, the SEO check, the contrast and font checks, a link check on the built site, and a Lighthouse run on the built pages. The result is one clear pass or fail on the commit, and a failure names the check and the file or page that broke.

**Why this priority**: The site is the proof of craft (constitution I). Today every check depends on the owner remembering to run it. This is the smallest slice that protects quality and works before any deploy exists.

**Independent Test**: Push a commit that breaks one rule (a broken internal link, a page with no description, a type error). The run fails and names that check. Revert it, and the run passes.

**Acceptance Scenarios**:

1. **Given** a clean commit, **When** it is pushed, **Then** all checks run and the commit shows a pass.
2. **Given** a commit with a type error, **When** it is pushed, **Then** the run fails at the type check and says which file.
3. **Given** a commit with a built page that links to a page that does not exist, **When** it is pushed, **Then** the link check fails and names the page and the link.
4. **Given** a commit that drops a page type below the quality bar, **When** it is pushed, **Then** the Lighthouse step fails and names the page and the category.
5. **Given** a pull request from a branch, **When** it is opened, **Then** the same checks run and the result shows on the pull request.
6. **Given** a pull request with a failed check, **When** the owner tries to merge it, **Then** the merge is refused until the check passes.
7. **Given** a direct push to `main`, **When** it is attempted, **Then** it is refused.

---

### User Story 2 - The site is live on notatki.dev (Priority: P1)

A visitor opens `https://notatki.dev` and sees the current site on the real domain over HTTPS. `https://www.notatki.dev` sends the visitor to the apex. Every push to `main` updates the live site without a manual step.

**Why this priority**: Nothing else about SEO and sharing can be proven until the site is public. It depends on the owner's approval, so it is a separate gate.

**Independent Test**: After the owner approves and connects the hosting, push a visible change to `main`. The change shows on `https://notatki.dev` and `https://www.notatki.dev` redirects to the apex.

**Acceptance Scenarios**:

1. **Given** the owner has approved the connection, **When** a commit reaches `main`, **Then** the live site shows it.
2. **Given** a visitor opens `https://www.notatki.dev/about/`, **When** the page loads, **Then** they end up on `https://notatki.dev/about/`.
3. **Given** a visitor opens `http://notatki.dev`, **When** the page loads, **Then** they end up on the HTTPS apex.
4. **Given** the live site, **When** its head tags and sitemap are read, **Then** every absolute URL uses `https://notatki.dev` and none contains `localhost` or a preview address.
5. **Given** the owner has not approved the connection, **When** this feature is worked on, **Then** nothing is connected, deployed or changed at the host or the domain.

---

### User Story 3 - Releases are marked and listed (Priority: P2)

The owner works with Conventional Commit messages. The repository keeps an open release pull request that proposes the next version number and a `CHANGELOG.md` entry built from those messages. When the owner merges it, the version is tagged and the changelog is updated. The live site is not affected, because it already deploys on every push.

**Why this priority**: Releases give a readable history for visitors to the repository, but they do not change what the site does.

**Independent Test**: Push a `feat:` commit to `main`. A release pull request appears with a minor version bump and the commit in the changelog. Merge it and the tag exists.

**Acceptance Scenarios**:

1. **Given** commits with `feat:` and `fix:` prefixes since the last release, **When** they reach `main`, **Then** a release pull request lists them under the right headings and proposes the matching version bump.
2. **Given** only `docs:` or `chore:` commits, **When** they reach `main`, **Then** no new release is proposed.
3. **Given** the owner merges the release pull request, **When** the merge completes, **Then** a version tag and a release entry exist.
4. **Given** a release is merged, **When** the live site is checked, **Then** it is unchanged by the release itself.

---

### User Story 4 - The checks that need the live site are run and recorded (Priority: P3)

After the first deploy, the owner can show that the live site passes the checks that cannot run before launch: an external structured-data validator on the home, About and one post; a feed validator on both feeds; Lighthouse performance on every page type; share previews of the home page, a post and About; and the sitemap submitted to a search console. Results are written down with real output. This closes task T051 of feature 005.

**Why this priority**: It needs the live domain and at least one real post for the post-specific parts, so it comes last.

**Independent Test**: Run each external check against `https://notatki.dev` and record the output in the review folder. Any failure becomes a task.

**Acceptance Scenarios**:

1. **Given** the live site, **When** the structured-data validator is run on the home, About and a post, **Then** it reports no error, or each error becomes a task.
2. **Given** the live site, **When** the feed validator is run on `/rss.xml` and `/uk/rss.xml`, **Then** it reports no error, or each error becomes a task.
3. **Given** the live site, **When** Lighthouse is run on every page type, **Then** the scores are recorded, and any page below the bar becomes a task.
4. **Given** the live site, **When** the home page, a post and About are shared in a chat that shows previews, **Then** the preview text describes a software engineering blog.
5. **Given** a first real post exists, **When** the checks for post pages are run, **Then** they run on that post, not on a sample.

---

### Edge Cases

- A check passes locally and fails in the repository run (different Node version, missing file, case-sensitive file names). The run uses the Node version in `.nvmrc`, and the failure message says which check.
- A check needs a published post, and the site has none yet (the three samples were deleted on 2026-12-09). Post-page checks are skipped with a visible note, not silently passed, and run as soon as a post exists.
- The Lighthouse score varies from run to run. A page fails only when it is below the bar on repeated runs, so one noisy run does not block a change.
- The link check meets an external site that is down or slow. External links are reported as warnings and never fail a run; internal links and anchors always fail it.
- A pull request from a fork or by a bot has no access to secrets. No check needs a secret to run (the release token is used only to open the release pull request).
- The release token expires or is revoked. The release pull request then stops appearing or its checks stop starting. The docs say where the token is, when it expires and how to replace it (FR-014), and the owner sees the failure on the release workflow, not silently.
- A required check is renamed or removed. The merge rule would wait for a check that never reports. Check names are stable and listed in the docs (FR-014).
- An urgent fix is needed while a check is broken. The owner may change the rule for that one merge, and MUST restore it right after; this is recorded in the docs.
- The release pull request is the only open change and its own checks fail (for example a changelog line breaks a rule). The failure is visible and fixable like any other change.
- A commit message does not follow Conventional Commits. The release tool ignores it (no commit message check is added); the changelog simply omits it.
- The live site and the repository disagree (a deploy fails). The owner sees the failure on the commit or at the host, and the previous live version stays up.
- `www` or the apex has a wrong DNS record, or the certificate is not ready. The domain step does not claim success until both addresses answer correctly over HTTPS.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: On every push and every pull request, the repository MUST run, with no manual step: the type check, the unit tests, the production build, the SEO check on the built site, the contrast check and the font check.
- **FR-002**: The same run MUST check every internal link and anchor in the built site, in both languages. A broken internal link MUST fail the run and name the page and the link. External links MUST be reported as warnings only.
- **FR-003**: The same run MUST audit the built pages with Lighthouse for every page type that exists (home, posts list, guides, life, tags, About, post, both languages), and MUST fail when SEO is below 100, or when performance, accessibility or best practices are below 95 (constitution I and the 005 spec). A page type with no page yet (a post) MUST be reported as skipped, not as passed.
- **FR-004**: A failed run MUST say which check failed and, where possible, which file or page. The checks MUST use the Node version in `.nvmrc` and MUST NOT need any secret. The only secret in this feature is the release token of FR-009.
- **FR-005**: `main` MUST accept changes only through pull requests whose checks have all passed (owner decision 2026-12-09). A change with a failed check MUST NOT be mergeable, and so MUST NOT be deployed. The rule MUST apply to the owner too. It MUST NOT require another person's approval (the owner works alone). A check run MUST NOT publish, deploy or change anything outside the run, and MUST finish within the time in SC-002.
- **FR-006**: The site MUST be served at `https://notatki.dev` over HTTPS and updated from every push to `main`. `https://www.notatki.dev` and the plain `http` addresses MUST redirect to the HTTPS apex, keeping the path.
- **FR-007**: Connecting the hosting and the domain, changing the merge rule of the repository, and creating or storing the release token, MUST NOT happen without the owner's explicit approval at that moment. Before approval, the feature MUST change nothing at the host, the DNS, the domain, the repository settings or the repository secrets. Approval for one step does not cover the next.
- **FR-008**: The live site MUST use `https://notatki.dev` for every absolute URL (canonical, hreflang, Open Graph, sitemap, feeds, structured data), with no `localhost` and no preview address, taken from the single site-address setting. A preview deployment of a branch MUST NOT be indexable.
- **FR-009**: The repository MUST keep a release pull request, built from Conventional Commits, that proposes the version bump and the `CHANGELOG.md` entry, and tags the version when the owner merges it. Only `feat`, `fix` and breaking changes MUST trigger a release. The release tool MUST open the release pull request with a personal access token, stored as a repository secret, so that the same checks start on it by themselves and it merges under the same rule. The token MUST be limited to this one repository and to the permissions the release tool needs, MUST have an expiry date the owner can see, and MUST NOT be printed in any log or appear in the built site.
- **FR-010**: A release MUST NOT change how or when the site deploys. A commit message check MUST NOT be added by this feature.
- **FR-011**: The feature MUST record, with real output, the external checks run on the live site: a structured-data validator on the home, About and a post, a feed validator on both feeds, Lighthouse on every page type, share previews of the home page, a post and About, and the submission of the sitemap to a search console. Each failure MUST become a task.
- **FR-012**: The feature MUST NOT add a runtime dependency, a tracker or any client script to the site. Any tool added to run the checks MUST be listed for the owner's approval first (constitution V), and MUST run only in the repository run, not on the site.
- **FR-013**: The owner MUST be able to run each check by hand with one command that matches what the repository runs, so a failure can be reproduced on the owner's machine.
- **FR-014**: The README (or the docs the owner points to) MUST describe, briefly, what the checks are, how to run them by hand, how a release happens, and what to do when a deploy or a check fails.

### Key Entities

- **Check run**: one execution of all checks for a commit or pull request. Has a result per check and a failure message.
- **Check**: one named rule (types, tests, build, SEO, contrast, fonts, links, Lighthouse). Pass, fail or skipped, with a reason.
- **Release**: a version tag with a changelog entry, produced from the commits since the last release.
- **Deployment**: the live version of the site, tied to one commit on `main`.
- **External check**: a validation that needs the live site (structured data, feeds, previews, performance, search console), with its recorded result.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of pull requests get all the checks without a manual step, and a change that breaks any one of them (types, a test, the build, an SEO rule, contrast, fonts, an internal link, a Lighthouse bar) is shown as failed with the check named and cannot be merged.
- **SC-002**: A full check run finishes in under 10 minutes.
- **SC-003**: A commit pushed to `main` is visible on `https://notatki.dev` within 5 minutes, with no manual step.
- **SC-004**: `www`, `http` and the apex all end on `https://notatki.dev` with the same path, in 100% of tested paths (home, `/about/`, `/uk/`, `/rss.xml`).
- **SC-005**: No built file and no served page contains `localhost` or a preview address, and branch previews carry `noindex`.
- **SC-006**: After a `feat:` commit reaches `main`, a release pull request with the right version bump and changelog line exists within 5 minutes, and merging it creates the tag.
- **SC-007**: Every external check of FR-011 has a recorded result with real output, and 0 open failures remain unlisted as tasks.
- **SC-008**: A failure message lets the owner find the broken file or page without opening the run log in more than one place.
- **SC-009**: No secret, tracker or client script is added to the site or its build output (the release token lives only in the repository settings and the release workflow), and the JavaScript sent on any page does not grow.
- **SC-010**: In a test, a pull request with a failed check is refused at merge, a direct push to `main` is refused, and a green pull request merges and appears on the live site within SC-003, in 100% of tries.

## Assumptions

- Failed checks gate the deploy through the merge rule (decided 2026-12-09): work happens on a branch, a pull request runs the checks, and the owner merges when they pass. Claude follows the same flow: it works on a branch and opens a pull request, and never pushes to `main`. `CLAUDE.md` and the project memory are updated to say so when this feature is built.
- Creating the release token and storing it in the repository is done by the owner or, with their explicit approval at that moment, by Claude. A token is a credential, so approval for it is separate from approval for Vercel, the domain and the merge rule (FR-007). Its permissions and expiry are chosen in the plan.
- The merge rule is a setting of the GitHub repository (protected `main`, required checks, no direct push, no required reviews). Changing that setting changes the repository outside the code, so it needs the owner's explicit approval at that moment, like the Vercel and domain steps (FR-007).
- Vercel builds every push to `main` (a merge), and builds a preview for each pull request. Vercel itself is not the gate: the gate is the merge rule.
- The repository is public on GitHub (`Saladikhanov/notatki`), so the checks and the release tool can run on it at no cost.
- The Vercel project is connected to the repository through its Git integration and deploys on push; no deploy token is stored in the repository. (This follows "hosted on Vercel; deploy on git push" in `CLAUDE.md`.)
- Preview deployments of branches and pull requests are allowed and are not indexable.
- A fresh clone builds with the default site address `https://notatki.dev`; the `PUBLIC_SITE_URL` setting is only for previews.
- The Lighthouse bar is the one already set: SEO 100; performance, accessibility and best practices 95 or higher (constitution I and the 005 spec). Scores are taken on the built site served in the run, desktop and mobile, with repeated runs to absorb noise.
- The link check covers internal links and anchors in the built output. External links are warnings.
- The release version starts at `0.x` and moves to `1.0.0` only when the owner says so (for example at the first real post). The current `package.json` version is `0.0.0`.
- Tools that run only in the repository run (a Lighthouse runner, a link checker, the release action) are not site dependencies, but each MUST be listed to the owner for approval before use, as `CLAUDE.md` asks before any dependency beyond the stack.
- The three sample posts were deleted on 2026-12-09, so post-page checks run only once the first real post exists. Until then, post-specific checks are reported as skipped.
- The owner can run the external validators from a browser, or Claude can run them with the owner's approval; only public documentation and the public site URL are ever sent to an outside service, never personal data.
