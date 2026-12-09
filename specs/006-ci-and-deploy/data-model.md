# Data model: CI and Vercel deploy

No site data changes. These are the records the feature creates or reads.

## Files added to the repository

| File | Purpose |
|---|---|
| `.github/workflows/ci.yml` | Checks on pull requests and pushes to `main` (jobs `verify`, `lighthouse-mobile`, `lighthouse-desktop`) |
| `.github/workflows/release-please.yml` | Opens and updates the release pull request, tags on merge |
| `.github/rulesets/protect-main.json` | The merge rule, kept for review; applied only after approval |
| `release-please-config.json`, `.release-please-manifest.json` | Release settings and current version (`0.0.0` at start) |
| `lighthouserc.mobile.json`, `lighthouserc.desktop.json` | Lighthouse CI settings and score bars |
| `scripts/check-links.ts`, `src/lib/links.ts`, `tests/links.test.ts` | Internal link and anchor check, with tests for the pure parts |
| `scripts/list-page-types.ts` | Lists present and missing page types for the job summary |
| `vercel.json` | `"trailingSlash": true` |
| `docs/ci.md` and a short README section | What the checks are, how to run them, how a release happens, what to do when something fails (FR-014) |
| `CHANGELOG.md` | Written by the release tool |

`package.json` gets scripts only (no dependency): `verify` (all local checks in order) and `check:links`.

## Check (one named rule)

| Field | Rule |
|---|---|
| name | one of `verify`, `lighthouse-mobile`, `lighthouse-desktop`; names never change without updating the merge rule |
| result | pass, fail or skipped; a skipped check MUST carry a reason |
| message | on failure: the step, and the file or page (and link or category) |

## Page types (for Lighthouse and the skipped note)

home, posts list, guides, life, tags, About, post, in `en` and `uk`. A type with no built page is `skipped`.

## Release

`version` (semantic, `0.x` until the owner says 1.0.0), `tag` (`v<version>`), `changelog entry` (from the commit messages since the last tag).

## Secret

`RELEASE_PLEASE_TOKEN`: the only secret. Used only by `release-please.yml`. Never in a log, never in `dist/`. Fine-grained personal access token, this repository only, Contents and Pull requests read and write, with a visible expiry date recorded in `docs/ci.md`.

## External check (live site)

`name`, `url checked` (public), `date`, `result`, `output kept in review/us4/`, `follow-up task` if it failed.
