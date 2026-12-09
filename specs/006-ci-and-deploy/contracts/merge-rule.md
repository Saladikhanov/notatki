# Contract: the merge rule

A repository ruleset, file `.github/rulesets/protect-main.json`. **Applied only after the owner's explicit approval.** Created with enforcement `evaluate` first, read back, then set to `active`.

| Rule | Value |
|---|---|
| target | branch `main` |
| pull request required | yes, 0 approving reviews (the owner works alone) |
| required status checks | `verify`, `lighthouse-mobile`, `lighthouse-desktop`; branch must be up to date |
| force push, deletion | blocked |
| bypass actors | none (it applies to the owner too) |

- The check names above must match `ci-checks.md` exactly. If a job is renamed or split, change both files and the ruleset together, or the rule waits for a check that never reports.
- Direct push to `main` is refused; a pull request with a failed or missing check cannot merge.
- Vercel deploys each merge to `main`. The rule, not Vercel, decides what can reach `main`.
- Emergency: relax the rule in the repository settings for one merge, then restore it and note it in the pull request. The steps are in `docs/ci.md`.
- The JSON field names are checked against the current GitHub REST reference for rulesets when the file is written (research R-06).
