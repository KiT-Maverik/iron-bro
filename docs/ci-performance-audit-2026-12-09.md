# CI architecture and performance audit — 2026-12-09

Baseline: `develop` at `3e7f43df837d84c1b50dfca38e01e09d29a80167`. Scope: all four `.github/workflows/*.yml`, the test runner, database migration gates, formatting, browser tests and branch rulesets. Times below are **observed examples**, not controlled benchmarks or expected future savings.

## Current topology and real costs

| Workflow / job                                                                | Trigger / purpose                                                                                          | Observed completed job                                                                 |
| ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `CI / Quality Gate`                                                           | All active PRs to develop/master; type-check, lint, smoke; production tier adds tests and builds           | [#257 run](https://github.com/KiT-Maverik/iron-bro/actions/runs/48410538338): **193s** |
| `CI / Review DB integration`                                                  | Master PRs, opt-in full-quality PRs, develop/master pushes; SQL migrations, PostgreSQL, MCP, curator roles | [#257 run](https://github.com/KiT-Maverik/iron-bro/actions/runs/48410538338): **163s** |
| `Signal Database Integration / Fresh PostgreSQL Schema and Production Checks` | Broad paths including `frontend/web/**`; real-DB signal tests plus redundant full quality                  | [#257 run](https://github.com/KiT-Maverik/iron-bro/actions/runs/48410538442): **202s** |
| `Authentication and account browser contracts`                                | Targeted auth/account/E2E paths; Chromium browser                                                          | [#257 run](https://github.com/KiT-Maverik/iron-bro/actions/runs/48409907594): **173s** |
| `PR Auto-format / fix`                                                        | Transition from draft to ready; changed-file-only formatter                                                | [#257 run](https://github.com/KiT-Maverik/iron-bro/actions/runs/48409792751): **29s**  |

In the latest **100 workflow runs** fetched for the audit (a short, heavily #257-skewed sample), `Signal Database Integration` had **37 runs and 0 cancellations**, while `CI` had **46 runs and 26 cancellations**. The old Signal DB workflow did **not** declare concurrency cancellation; its repeated runs kept executing while newer revisions arrived. These are counts in a nonrepresentative activity window, not long-term failure/cancellation rates.

The three concurrent jobs in the representative #257 pair consume **558 runner-seconds (~9.3 runner-minutes)** while finishing within ~202 seconds wall-clock. Runner time is the sum of job durations, not elapsed PR time. Exact billed minutes depend on GitHub rounding, OS multiplier and plan. No cost claim is made.

On the small footer-only PR #258, `Quality Gate` finished in **70s** while `Signal Database Integration` kept a separate PostgreSQL runner occupied for **141s before failing the full suite** (runs [CI](https://github.com/KiT-Maverik/iron-bro/actions/runs/48410383958) and [Signal DB](https://github.com/KiT-Maverik/iron-bro/actions/runs/48410384005)). The previous attempt failed on Prettier before any SQL test ran ([run](https://github.com/KiT-Maverik/iron-bro/actions/runs/48409862504)). This is unnecessary infrastructure startup for a content-only frontend change.

Within the 202s Signal DB sample, roughly 18s was PostgreSQL container startup, 12s dependency installation, 18s shared dependency build, 29s type checks, 20s lint, 15s real-DB tests, 47s full tests, 6s backend build and 19s frontend build. Durations are rounded from GitHub step timestamps and may vary by runner/cache/content.

The Chromium sample spends ~47s on `npm ci`, ~30s on an out-of-lockfile Playwright test-runner installation, ~22s installing Chromium and ~50s running browser tests. Browser setup and tests are a real, distinct quality gate; removing them to save time is not justified.

## Verified obsolescence and duplication

1. `Signal Database Integration` dates to 2026-12-03. It gained legacy typed-signal import tests on 2026-12-04, and those were removed alongside the imported signal catalog in [#158](https://github.com/KiT-Maverik/iron-bro/commit/3264b6c4f317027264791e77432a44bc0863d1c4) on 2026-12-06. Its name and broad frontend trigger no longer match its unique remaining scope.
2. Signal DB duplicates `npm ci`, shared builds, type checks, lint, the entire `npm test` suite and both production builds. **Not entirely redundant:** its `IRON_BRO_TEST_DATABASE_URL` runs signal SQL tests that are skipped in generic `npm test` without a DB URL. Preserve that coverage.
3. `CI` retains base branch filters for merged `feat/claim-email-x-registration-funnel`, `integration/issue-121-premium-thresholds` and `integration/iron-bro-2-professional-network`. At the same time it does **not** include active child PR targets such as `integration/privacy-network-redesign`; those PRs may not get the normal gate.
4. The old frozen-selection one-off conditional in Signal DB matches `feature/iron-bro-2-e-frozen-review-snapshot`. It is no longer a present PR target and its script hard-requires the retired `integration/iron-bro-2-professional-network` base. `CI` also carries branch-specific legacy migration smoke conditions. Remove dead wiring only; keep historical SQL migrations when used by the populated forward-upgrade gate.
5. `CI / Review DB integration` validates **populated forward-only migrations** and database entitlements. It is not interchangeable with `npm test`, and must remain on release PRs and develop/master pushes. Never replace it with `drizzle-kit push` against a populated DB.
6. `PR Auto-format` writes only when transitioning to ready, using a scoped GitHub App token. Keep this separate from the read-only quality gate, including its no-write-to-forks protection. Running an explicit Prettier check in the full gate remains useful as the fail-closed backstop.
7. Browser workflow currently installs `@playwright/test@1.58.0` with `npm install --no-save --package-lock=false`, which means the runner is pinned but **not locked** with the other application dependencies. The browser suite deliberately uses a mocked auth provider. Confirm and lock the dependency in a dedicated follow-up; avoid silently weakening browser coverage.

## Baseline regression exposed by full validation

The initial opt-in full `Quality Gate` verification on this audit PR [failed](https://github.com/KiT-Maverik/iron-bro/actions/runs/48412936950) because `frontend/web/content/content.test.ts` still hard-coded the **three** footer social labels from before Moltbook was added in PR #258; actual content now has four. The previous `develop` fast gate did not run this test, while the old Signal DB workflow had surfaced the failure. This PR fixes that single stale assertion while retaining the full suite for master-bound release PRs. The audit PR temporarily exercised full validation to identify this issue, but default ready develop PRs must remain on Develop FastGate. This is a test expectation update matching already-merged UI content, not a relaxation of coverage.

## Consolidation criteria

- Preserve the protected **`Quality Gate`** check name. The [develop](https://github.com/KiT-Maverik/iron-bro/rules/28655539) and [master](https://github.com/KiT-Maverik/iron-bro/rules/28655492) rulesets currently require that check, not the Signal DB workflow. Rulesets were read on 2026-12-09.
- **Preserve the established three-tier contract:** Draft PRs run only whitespace/workspace integrity, ready PRs into `develop` or `integration/**` and pushes to `develop` run the lightweight type/lint/smoke gate, and only ready PRs into `master` or pushes to `master` run the complete tests/builds and PostgreSQL release suite. Never promote develop-ready code PRs to the production tier based on changed paths.
- Retain the existing `Review DB integration` job, including the original standalone workflow's unique disposable real-DB signal tests, but run it only on the master release tier. No PostgreSQL container is started for frontend content or normal develop/integration PRs.
- Keep production-grade DB integration on ready `master` PRs and `master` pushes. The release gate always runs the populated forward-only migrations; develop remains intentionally lightweight. Do not use PR-body markers to bypass these tiers.
- Keep child integration branch PRs covered by `CI`; keep browser checks path-scoped to auth/registration/E2E code. Do not globally disable `pull_request.edited` on the workflow because opt-in validation is controlled by a PR body marker.
- Cancel superseded long-running runs per PR/ref, while retaining the same protected job status.
- Remove the retired Signal DB workflow after its unique SQL-test environment is moved. The special historical forward-upgrade scripts can remain available until their supported migration window is explicitly retired.

## Post-change validation checklist

- Verify Draft, ready develop/integration, develop push, ready master and master push all run their prescribed tiers. Full tests/builds and PostgreSQL release checks must not run on develop by default.
- Check `Quality Gate` exists and is green for this PR; verify signal SQL tests execute with a disposable PostgreSQL URL when the consolidated release DB job runs on master. Prior opt-in full CI verification on this audit branch successfully ran the consolidated DB suite before the strict tier restoration.
- Confirm the formerly separate `Signal Database Integration` workflow no longer appears on new PR heads; historical runs can remain in Actions. Dedicated Chromium E2E may still run on path-matched auth code independent of the main three tiers.
- Compare at least one future ready frontend-only PR and one DB-changing PR against the samples above. Record actual runner and wall-clock minutes rather than promising unmeasured savings.
- Revisit installing Playwright from the package lock, caching downloads carefully (keyed by pinned browser version), baseline formatting costs, and automatic cancellation of obsolete browser runs in follow-up PRs if warranted.

## Limits of this audit

This is a CI configuration review with **real GitHub run and step timestamps** and branch ruleset inspection. It is not a reproducible multi-run statistical benchmark; no latency, rate or monetary savings are asserted until post-change measurements exist. The audit does not certify successful historical data migration against production data; all PostgreSQL tests remain disposable.

## Tier-policy correction

During review, the project owner reaffirmed that **full validation runs only for master**, lightweight checks for develop (including post-merge push), and minimal checks for Draft PRs. An intermediate audit commit mistakenly promoted ready code PRs into develop to the full production suite and added a per-PR classifier. That experiment has been reverted from the final CI design. In the final implementation, tier choice depends only on the target/branch and Draft status. The unique live-PostgreSQL tests remain consolidated into the **master-only** DB release job. The measured pre-correction full-CI run establishes coverage but is not a measurement of the final ready-develop tier.
