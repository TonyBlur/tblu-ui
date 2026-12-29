# Release policy

Every `0.x` release is a prerelease; pre-1.0 versions follow clean SemVer `0.y.z` (no `-rc.xx` suffix before `1.0.0`). Versions with `alpha`, `beta`, `rc` or another SemVer prerelease suffix remain prereleases at `1.0.0+`. A stable `1.0.0` requires the documented state and accessibility matrix, integration coverage, migration notes and reproducible validation.

- All three GitHub Releases (`v0.1.0`, `v0.1.1`, `v0.2.0-beta.1`) were withdrawn on 2026-10-15 at the owner's request. The release list is empty. Source tags remain immutable checkpoints.
- Current improvements are local working changes under review. Do not create another release or push them automatically.
- The release-policy workflow corrects an accidentally stable pre-1.0 GitHub release. It does not delete or rewrite tags.
- Run `node scripts/release-policy.mjs <tag> <prerelease-boolean>` before publishing.
- Pin a tag or commit in consuming applications. An npm registry publication is a separate explicit step; these versions are distributed through GitHub.

Publish only after `npm ci`, `npm run check`, `npm test`, `npm run build` and the browser verification documented in `COVERAGE.md`. Report any incomplete check without presenting a preview as production-certified.
