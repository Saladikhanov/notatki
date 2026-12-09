# Quickstart: CI and Vercel deploy

Run in this order. Steps marked **approval** change something outside the code and wait for the owner.

| # | Story | Step | Expected |
|---|---|---|---|
| 1 | US1 | `npm run verify` on a clean checkout | All local checks pass; same order as `verify` |
| 2 | US1 | Open a pull request with a clean change | `verify`, `lighthouse-mobile`, `lighthouse-desktop` all pass; reports are attached as an artifact |
| 3 | US1 | Open a pull request with a deliberate error each time: a type error, a failing test, a missing description, a broken internal link, a page below a Lighthouse bar | Each run fails at the right check and names the file, page or category (SC-001, SC-008) |
| 4 | US1 | Read the Lighthouse job summary | Page types with no built page (a post, until the first post exists) show as skipped |
| 5 | US1 | Time a clean run | Under 10 minutes (SC-002); record the real time |
| 6 | US3 | **approval**: create the token, store it as `RELEASE_PLEASE_TOKEN` | The secret exists; its expiry date is in `docs/ci.md`; it is never printed |
| 7 | US3 | Merge a `feat:` change | Within 5 minutes a release pull request appears with a minor bump and the line in the changelog; its checks start by themselves (SC-006) |
| 8 | US3 | Merge only `docs:` changes | No new release pull request |
| 9 | US3 | Merge the release pull request | Tag `v0.1.0` and a release entry exist; the live site is unchanged by the release |
| 10 | US2 | **approval**: connect Vercel and the domain; add `vercel.json` | Production deploy of `main`; the checks in `contracts/deploy.md` all pass (SC-003, SC-004) |
| 11 | US2 | Open a pull request and look at its preview | Preview works; the response has `X-Robots-Tag: noindex` (SC-005) |
| 12 | US2 | `grep -r localhost` on the served pages and the build | No match (SC-005) |
| 13 | US1 | **approval**: apply the ruleset in `evaluate` mode, read it back, then set it `active` | A failing pull request cannot merge; a direct push to `main` is refused; a green pull request merges and is live within 5 minutes (SC-010) |
| 14 | all | Compare the JavaScript in `dist/_astro` (16,210 bytes in one file on 2026-12-09); `grep -r` `dist/` for `RELEASE_PLEASE_TOKEN` and tracker hosts | No growth; no match (SC-009) |
| 15 | US4 | After the first real post, run the external checks from `research.md` R-08 on the live site | Results saved in `review/us4/`; each failure becomes a task (SC-007) |

Commands before each review gate: `npm run verify`.
