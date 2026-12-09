# Contract: release markers

Workflow `release-please.yml`. Trigger: `push` to `main`. `permissions: contents: write, pull-requests: write`. The action gets `token: ${{ secrets.RELEASE_PLEASE_TOKEN }}` so the release pull request starts the checks of `ci.yml`.

| Setting | Value |
|---|---|
| release type | `node` (updates `package.json` and the lock file version) |
| starting version | `0.0.0` (`.release-please-manifest.json`) |
| pre 1.0 rules | `feat` raises the minor version, `fix` the patch; 1.0.0 only when the owner says so |
| tag | `v<version>` |
| opens a release for | `feat`, `fix`, `perf`, breaking changes |
| hidden from the changelog | `chore`, `test`, `style`, `refactor`, `build`, `ci` |
| changelog file | `CHANGELOG.md` |

- Merging the release pull request tags the version and creates a release entry. It does not touch deployment: Vercel already deployed each merge.
- A commit message that is not a Conventional Commit is ignored. No commit message check is added (out of scope).
- The release pull request is merged under the same merge rule as any other pull request.
- The token expiry date is written in `docs/ci.md`. When the token fails, the release workflow run fails visibly.
