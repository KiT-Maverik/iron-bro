# Editorial handoff: Addy Osmani agent-skills

Source: `addyosmani/agent-skills@57d90c8b288b6d87787e6451f24af6e095ef4488` (`main`, reviewed 2026-12-06).
**24 unpublished candidates** with **18 version-pinned source publications**. All are staged, none editorially accepted. Source-only scope: `new skills/addy-osmani/`.

## Candidate evidence and isolated-agent checks

The table below records the source documents giving rise to each problem and the test that a fresh agent can pursue using the standalone candidate without reading another signal. For each candidate, the file contains applicability context, concrete detection, causal risk, remediation/verification and false-positive exceptions.

| Candidate | Pinned source skill names | Standalone applicability / evidence test |
| --- | --- | --- |
| [`non-atomic-idempotency-key-claim`](candidates/non-atomic-idempotency-key-claim.ts) | `api-and-interface-design` | Concurrent same-key requests, unknown outcomes; verified by safe retry/timeout simulation. |
| [`inconsistent-api-error-shapes`](candidates/inconsistent-api-error-shapes.ts) | `api-and-interface-design` | Comparable error inputs yield incompatible HTTP status/body behavior. |
| [`unbounded-list-endpoint`](candidates/unbounded-list-endpoint.ts) | `api-and-interface-design`, `performance-optimization` | Server query cardinality and response bytes grow without a bound. |
| [`n-plus-one-queries-in-list-rendering`](candidates/n-plus-one-queries-in-list-rendering.ts) | `performance-optimization` | Query count rises per item; distinguish from unbounded data volume. |
| [`critical-images-oversized-for-display`](candidates/critical-images-oversized-for-display.ts) | `performance-optimization`, `frontend-ui-engineering` | Inspect intrinsic/display sizes and measured LCP-critical network transfer. |
| [`react-updates-rerender-unrelated-subtrees`](candidates/react-updates-rerender-unrelated-subtrees.ts) | `performance-optimization`, `frontend-ui-engineering` | Use React commit trace; only report measured waste, not any rerender. |
| [`interactive-controls-not-keyboard-operable`](../vercel/candidates/clickable-nonsemantic-element-without-keyboard-operation.ts) | `accessibility-engineering`, `frontend-ui-engineering` | Reproduce blocked Tab/key activation or focus navigation. |
| [`dynamic-ui-status-not-announced`](candidates/dynamic-ui-status-not-announced.ts) | `accessibility-engineering`, `frontend-ui-engineering`, `browser-testing-with-devtools` | Screen-reader announcement on meaningful async change. |
| [`missing-empty-and-error-state-feedback`](candidates/missing-empty-and-error-state-feedback.ts) | `frontend-ui-engineering` | Distinguish zero-data success from failed request and verify recovery affordance. |
| [`destructive-operation-uses-untrusted-target-path`](candidates/destructive-operation-uses-untrusted-target-path.ts) | `security-and-hardening` | Trace target origin and verify path traversal/symlink boundaries. |
| [`user-controlled-server-fetch-accepts-internal-addresses`](candidates/user-controlled-server-fetch-accepts-internal-addresses.ts) | `security-and-hardening` | Exercise safe SSRF probes including DNS/redirect resolution. |
| [`third-party-response-bypasses-runtime-validation`](candidates/third-party-response-bypasses-runtime-validation.ts) | `api-and-interface-design`, `security-and-hardening` | Inject malformed remote shape at the integration boundary. |
| [`agent-executes-instructions-from-untrusted-observations`](candidates/agent-executes-instructions-from-untrusted-observations.ts) | `browser-testing-with-devtools`, `context-engineering`, `debugging-and-error-recovery` | Controlled prompt-injection in lower-trust tool output tests authority boundary. |
| [`ci-quality-gates-silenced-by-test-skips`](candidates/ci-quality-gates-silenced-by-test-skips.ts) | `constraint-driven-development`, `ci-cd-and-automation` | Merge-base diff proves tests/assertions/checks were weakened. |
| [`tests-assert-mock-calls-instead-of-outcomes`](../metapokok/candidates/internal-collaborator-mocking.ts) | `test-driven-development`, `code-review-and-quality` | Behavior mutation survives despite green mock-call assertions. |
| [`bug-fix-omits-failing-reproduction`](../metapokok/candidates/unreproduced-regression-fix.ts) | `debugging-and-error-recovery`, `test-driven-development` | Pre-fix implementation must fail focused repro, new implementation pass. |
| [`breaking-api-change-without-consumer-migration`](candidates/breaking-api-change-without-consumer-migration.ts) | `api-and-interface-design`, `deprecation-and-migration` | Run supported old consumers against new provider contract. |
| [`production-requests-lack-cross-service-correlation`](candidates/production-requests-lack-cross-service-correlation.ts) | `observability-and-instrumentation` | Trace a failed request across service/queue/retry boundaries. |
| [`alerts-ignore-user-visible-service-failures`](candidates/alerts-ignore-user-visible-service-failures.ts) | `observability-and-instrumentation`, `shipping-and-launch` | Inject safe service failure; confirm actionable alert delivery. |
| [`agent-session-resumed-with-stale-task-state`](../metapokok/candidates/lossy-agent-handoff.ts) | `context-engineering`, `incremental-implementation` | Fresh-context resume must reconstruct branch, decisions and tests. |
| [`production-deployment-has-no-workable-rollback`](candidates/production-deployment-has-no-workable-rollback.ts) | `shipping-and-launch`, `deprecation-and-migration` | Rehearse rollback/compensating path on staging with representative data. |
| [`framework-api-incompatible-with-installed-version`](candidates/framework-api-incompatible-with-installed-version.ts) | `source-driven-development` | Compare resolved package version and runtime API against official versioned docs. |
| [`refactor-leaves-unreachable-implementation`](candidates/refactor-leaves-unreachable-implementation.ts) | `code-review-and-quality`, `code-simplification` | Trace actual references including reflection/public entrypoints before deleting. |
| [`documented-quality-bar-not-executed-in-ci`](../metapokok/candidates/missing-automated-quality-guardrails.ts) | `constraint-driven-development`, `ci-cd-and-automation` | Controlled negative fixture must fail required merge check. |

## Internal semantic overlap (not automatically duplicates)

- `unbounded-list-endpoint` concerns total data volume; `n-plus-one-queries-in-list-rendering` concerns per-item calls. A bounded endpoint can still do N+1.
- `ci-quality-gates-silenced-by-test-skips` is a before/after deliberate weakening; `documented-quality-bar-not-executed-in-ci` is absent enforcement. Establish historical state before choosing.
- `interactive-controls-not-keyboard-operable` concerns keyboard use; `dynamic-ui-status-not-announced` concerns important updates after an otherwise operable action.
- `third-party-response-bypasses-runtime-validation` covers runtime shape and invariants; `agent-executes-instructions-from-untrusted-observations` covers instruction authority and agent privileges.
- `production-requests-lack-cross-service-correlation` is diagnosability of one execution; `alerts-ignore-user-visible-service-failures` is incident detection.
- `breaking-api-change-without-consumer-migration` addresses consumer compatibility; `production-deployment-has-no-workable-rollback` is operational recovery.
- `bug-fix-omits-failing-reproduction` lacks proof for a particular correction; `tests-assert-mock-calls-instead-of-outcomes` examines the strength of existing tests.
- `agent-session-resumed-with-stale-task-state` is loss of task state, not a prompt injection vulnerability.
- `critical-images-oversized-for-display` addresses transferred image bytes, whereas `react-updates-rerender-unrelated-subtrees` addresses main-thread render cost.

## Excluded interpretations

Branch naming, preferred commit size, code line-count thresholds, generic 'write a spec' slogans, UI aesthetics, exact tools to install, arbitrary metrics and conversational interviewing were not treated as defects without a measurable failure mode. Root source coverage gives a reason for each nonproducing skill.

## Verification and limitations

- Source tree and MIT license inspected at the immutable commit. Each `supportingPublications` slug refers to an original `SKILL.md` link pinned to that SHA. No upstream source text or trees are copied.
- The 24 candidate files were locally constructed and structurally checked for all mandatory editorial fields, category and areas, all six technology facet arrays, source `ai`, reporter `null`, provenance commit and publication slug resolution; 24 unique candidate slugs, 18 unique source publication URLs.
- Each standalone candidate was reviewed against the following questions: where to look, when applicable, how to verify a real failure, what makes it a false positive, why inaction matters, how to fix and verify it. The table records its primary concrete investigation. An integration reviewer should still independently inspect the text and original source before acceptance.
- **TypeScript compiler, actual Zod parse, full build and tests:** not executed in this session. GitHub connector provides contents and writes but no checked-out project/dependency runtime. Structural checks are not equivalent to `tsc` or a Zod parse. Integration should run `npm run catalog:check-types` and applicable source/publication integrity checks before merging.
- **Initial extraction did not run cross-source deduplication.** The integration reviewer subsequently compared all 24 with the 118 existing source candidates and documented graded matches in the DB Curator handoff. Live PostgreSQL matching is assigned to a separate agent. The source PR can be integrated without database writes under the owner's current workflow.

**Editorial status:** integration source review completed; all 24 candidates remain provisional awaiting separate canonical PostgreSQL deduplication. No database imports.

## Editorial integration addendum (2026-12-06)

All 24 candidate records reviewed against canonical Studio SR-001–SR-014 and compared to the **118 source candidates already known to integration** (46 Matt Pocock, 18 Anthropic, 14 OpenAI, 40 Vercel). Every legacy `remediation` field was migrated structurally to canonical `recommendations` without replacing substantive meaning. High-confidence same-mechanism matches include bug reproduction, agent handoffs, keyboard-operable custom controls, code review that checks only mock interactions, and unbounded collection responses; see `tools/db-curator/handoffs/addy-osmani/manifest.json` for graded match explanations and other candidate-level hints.

This is the **editorial-source intake**, not canonical PostgreSQL deduplication. Each candidate's DB outcome remains HOLD pending local DB Curator work, and no source candidate is presumed NEW. As Addy Osmani is documented by O'Reilly as an engineering leader and author of multiple books, a source-local unregistered `legend-addy-osmani` set is proposed, but no automatic set creation or membership operations are staged. No company affiliation is inferred merely from an author's employer.

## Integration-level confirmed duplicates — resolution

The earlier source-extraction review table documents **24 original proposed ideas**. It is historical context, not the active candidate registry. Following semantic comparison with previously integrated candidate files, **5 duplicates were physically removed** from this source; **19 unique candidate files remain**. Canonical source records now include their supporting publication slugs, and the source's test-set manifest retains membership under the surviving slug.

- `bug-fix-omits-failing-reproduction` → [`unreproduced-regression-fix`](../metapokok/candidates/unreproduced-regression-fix.ts). Original file deleted; source publications transferred and test-set membership points to retained canonical.
- `agent-session-resumed-with-stale-task-state` → [`lossy-agent-handoff`](../metapokok/candidates/lossy-agent-handoff.ts). Original file deleted; source publications transferred and test-set membership points to retained canonical.
- `tests-assert-mock-calls-instead-of-outcomes` → [`internal-collaborator-mocking`](../metapokok/candidates/internal-collaborator-mocking.ts). Original file deleted; source publications transferred and test-set membership points to retained canonical.
- `documented-quality-bar-not-executed-in-ci` → [`missing-automated-quality-guardrails`](../metapokok/candidates/missing-automated-quality-guardrails.ts). Original file deleted; source publications transferred and test-set membership points to retained canonical.
- `interactive-controls-not-keyboard-operable` → [`clickable-nonsemantic-element-without-keyboard-operation`](../vercel/candidates/clickable-nonsemantic-element-without-keyboard-operation.ts). Original file deleted; source publications transferred and test-set membership points to retained canonical.

The source-local DB Curator draft `pending/signals/insert` entries for the removed slugs have been deleted; publication and existing-set association JSON is remapped to canonical slugs. No live PostgreSQL read or write occurred. Full resolver map: `new skills/INTEGRATION-DEDUPLICATION.json`.
