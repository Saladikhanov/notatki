# Contract: the merge rule

A repository ruleset, file `.github/rulesets/protect-main.json`. **Applied only after the owner's explicit approval.** Created with enforcement `disabled` first (`evaluate`, the dry-run mode, is Enterprise-only per GitHub's reference), read back, then set to `active` with a second go-ahead. To turn it off again at once: `gh api --method PUT repos/Saladikhanov/notatki/rulesets/<id>` with the same body and `"enforcement": "disabled"` (the exact command goes in `docs/ci.md`).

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
- Field names (GitHub REST reference, read 2026-12-09): `name`, `target` `branch`, `enforcement` (`disabled`, `active`, `evaluate`), `conditions.ref_name.include` `["refs/heads/main"]`, `bypass_actors` `[]`; rules `pull_request` (parameters `required_approving_review_count` 0, `dismiss_stale_reviews_on_push`, `require_code_owner_review`, `require_last_push_approval`, `required_review_thread_resolution`, all required), `required_status_checks` (parameters `required_status_checks` `[{"context": ...}]` and `strict_required_status_checks_policy`), `non_fast_forward`, `deletion`.
- The `context` value is the name of the check as it appears on a commit. The reference does not say whether that is the job name or `workflow / job`; T012 reads the real name from a real run before the file is written.
