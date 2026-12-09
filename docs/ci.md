# Iron Bro CI and branching

## Branch policy

- `master`: production branch. Pull requests targeting it must pass **Production Quality** before merge.
- `develop`: integration branch, created from `master`. Pushes run **Develop FastGate**; ready runtime-code PRs run **Production Quality**, with documentation-only changes retaining FastGate.
- Feature branches: open draft pull requests against `develop`; use `Ready for review` when the work is ready for broader checks.
- Do not merge `develop` into `master` without a production-quality PR run.

The single **CI / Quality Gate** job name is deliberately stable across tiers so a branch protection rule can require the same check for draft and ready pull requests. A draft success is **not** production validation.

| Trigger                                                                         | Tier               | Scope                                                                                                                     |
| ------------------------------------------------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Draft PR into develop/master                                                    | Draft FastGate     | Changed-line whitespace, workspace manifest/lockfile sanity                                                               |
| Ready docs-only PR into develop/integration, or push to develop                 | Develop FastGate   | Draft checks, npm ci, ordered shared builds, all workspace type checks and lint, backend HTTP smoke                       |
| Ready code PR into develop/integration, ready PR into master, or push to master | Production Quality | Develop checks, Prettier on every added/modified file, every discovered workspace test, backend and web production builds |

PR transitions, edits, and branch updates retrigger CI. Concurrency cancellation prevents obsolete runs from accumulating for one PR/branch. A lightweight, tested file-impact classifier runs first; it preserves a full gate for unknown source paths and routes schema, backend, MCP and auth-impacting changes into the existing PostgreSQL integration job. A documentation-only ready PR does not consume a PostgreSQL runner. All master-bound PRs, explicit production-quality requests and develop/master pushes still run PostgreSQL integration regardless of changed paths.

## Local equivalents

Run from the repository root with Node.js 22:

```bash
npm ci
npm run ci:validate                  # no dependency installation required
npm run app:build:dependencies
npm run code:check-types
npm run code:lint
npm run -w @iron-bro/server test:smoke
npm run ci:format:check              # production tier (changed files)
npm run code:format:check            # optional full legacy-baseline audit
npm test                             # production tier
npm run -w @iron-bro/server app:build
npm run -w @iron-bro/web app:build
```

The test runner discovers `*.test.ts` and `*.test.tsx` recursively in every active npm workspace and fails if it finds none. Add tests next to source without editing a manual test-file list. Generated outputs, dependencies and caches are excluded. Shared packages build in topological order: **DB → contracts → API → API hooks**. The production job builds this chain only once, then the server and web.

The retired Gallery frontend is removed. The legacy standalone Signal Database Integration workflow was consolidated into the main CI. The main workflow runs disposable PostgreSQL integration checks for relevant PR changes and protected pushes, while a targeted Chromium workflow tests owner authentication, registration and API key management. Chromium runs in the existing dedicated browser workflow against the local mocked authentication provider; passing it is **not** evidence of a live email/X-provider integration. The PostgreSQL job separately verifies schema guards and populated forward migrations without touching deployed data.

## GitHub branch protection setup

After a successful run exists, configure rulesets for `develop` and `master` to require status check **Quality Gate** (possibly displayed as `CI / Quality Gate`). Require PRs on both branches; restrict direct pushes to `master`, including administrators if desired; require up-to-date branch checks. GitHub rulesets are not created by this workflow file and must be configured separately in repository settings. Keep `main` distinct from `master`: this repository's current GitHub default branch is still the legacy `main`.

**Formatting baseline:** The first production validation reported 1,023 Prettier-noncompliant files predating CI. Mass-reformatting the entire signal knowledge corpus in this CI PR would create unrelated editorial churn. Accordingly Production Quality requires Prettier for **all added and modified files** on a PR (or all files changed in a push), while TypeScript, lint, tests and builds remain repository-wide. The existing `code:format:check` script remains as the explicit full-repository audit; the legacy formatting backlog needs a separate migration PR. CI does not silently suppress Prettier errors in changed files.

If existing TypeScript, lint, test or build issues fail the initial gate, fix the baseline rather than masking failures or adding `continue-on-error`. Draft PRs intentionally provide early feedback rather than a publishable quality guarantee.
