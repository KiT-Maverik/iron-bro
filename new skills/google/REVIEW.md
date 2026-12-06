# Google source candidates — handoff

Source: `google/skills`, `main` commit `7507b18716900c8487958108079091f1fd7d86c2`. 15 extracted signal candidates from 9 source skills (14 active after integration review); 9 unique source publication URLs. This is **not** cross-source semantic dedup or permission to import. See `SOURCE-COVERAGE.md` for exhaustive path inventory and the incomplete source-review caveat.

## Candidate / evidence map

| Candidate | Inspected source evidence | State |
| --- | --- | --- |
| `api-key-used-as-end-user-authentication` | `skills/cloud/api-gateway-backend-security-and-rate-limiting/SKILL.md` | Prepared; editorial decision pending |
| `api-gateway-backend-remains-publicly-accessible` | `skills/cloud/api-gateway-backend-security-and-rate-limiting/SKILL.md`, `skills/cloud/api-gateway-backend-security-and-rate-limiting/references/backend-security.md` | Prepared; editorial decision pending |
| `quota-metric-renamed-before-old-gateways-retire` | `skills/cloud/api-gateway-backend-security-and-rate-limiting/SKILL.md`, `skills/cloud/api-gateway-backend-security-and-rate-limiting/references/quotas-and-rate-limiting.md` | Prepared; editorial decision pending |
| `operation-security-override-disables-quota-tracking` | `skills/cloud/api-gateway-backend-security-and-rate-limiting/SKILL.md`, `skills/cloud/api-gateway-openapi-spec-authoring/SKILL.md`, `skills/cloud/api-gateway-backend-security-and-rate-limiting/references/client-authentication.md` | Prepared; editorial decision pending |
| `operation-backend-path-translation-silently-changes-routing` | `skills/cloud/api-gateway-openapi-spec-authoring/SKILL.md`, `skills/cloud/api-gateway-openapi-spec-authoring/references/openapi-3-extensions-and-limits.md` | Prepared; editorial decision pending |
| `statefulset-not-covered-by-effective-disruption-budget` | `skills/cloud/gke-unprotected-statefulset/SKILL.md` | Prepared; editorial decision pending |
| `statefulset-counted-ready-without-readiness-probes` | `skills/cloud/gke-statefulset-without-probes/SKILL.md` | Prepared; editorial decision pending |
| `database-write-and-event-publish-can-diverge` | `skills/cloud/google-cloud-solution-event-driven-decoupling/SKILL.md`, `skills/cloud/google-cloud-solution-event-driven-decoupling/references/phase1-outbox-and-bulkheads-go.md` | Prepared; editorial decision pending |
| `consumer-replays-non-idempotent-side-effects` | `skills/cloud/google-cloud-solution-event-driven-decoupling/SKILL.md`, `skills/cloud/google-cloud-solution-event-driven-decoupling/references/phase3-consumer-and-autoscaling.md` | Prepared; editorial decision pending |
| `transient-event-failure-is-acknowledged` | `skills/cloud/google-cloud-solution-event-driven-decoupling/SKILL.md`, `skills/cloud/google-cloud-solution-event-driven-decoupling/references/phase3-consumer-and-autoscaling.md` | Prepared; editorial decision pending |
| `agent-tool-egress-not-governed-by-authorization-policy` | `skills/cloud/google-cloud-solution-multi-agent-security/SKILL.md` | Prepared; editorial decision pending |
| `evaluation-quality-gate-weakened-to-mask-regressions` | `skills/cloud/agent-platform-eval-flywheel/SKILL.md`, `skills/cloud/agent-platform-eval-flywheel/references/failure_patterns.md` | Prepared; editorial decision pending |
| `integration-reports-success-while-steps-fail` | `skills/cloud/application-integration-troubleshooting/SKILL.md` | Prepared; editorial decision pending |
| `dpop-private-key-exportable-in-client-code` | `skills/identity/dpop-adoption/SKILL.md` | Prepared; editorial decision pending |
| `dpop-nonce-challenge-retries-with-stale-proof` | `skills/identity/dpop-adoption/SKILL.md` | Prepared; editorial decision pending |

## Editorial rationale and internal overlap

- API gateway candidates separate three unrelated mechanisms: key ≠ user identity; public origin bypass; API-wide quota-key compatibility during rollout. A fourth candidate concerns OpenAPI security override semantics, and a fifth backend path translation. Review overlapping routes independently; do not report two findings for one root cause.
- StatefulSet budget selector/availability and readiness correctness are separate controls: the presence of one does not fix the other.
- Outbox atomicity, idempotent effects under redelivery and ack/nack failure classification cover three different event-chain failure points. A durable outbox does not make downstream effects idempotent.
- Agent egress policy governs downstream tool authorization, not just ingress authentication. Evaluation threshold gaming concerns quality-gate integrity rather than a particular model's poor output.
- Integration execution-level success vs failed required subtasks is different from broker acknowledgment. DPoP private-key export and nonce-proof regeneration are separate security and protocol failures.
- No candidate assumes that one vendor-specific design is universally mandatory. Each has an applicability test, false-positive exceptions and narrow verification instructions. Candidate wording is independently drafted, not copied from upstream instructions.
- Excluded from this first pass: setup instructions, CLI invocations, product-only how-tos, unsupported extrapolations, broad well-architected slogans and instructions that merely ask an agent to call a specific Google tool. Other source files remain inventory-only; they are **not** adjudicated irrelevant.

## Local QA and limits

Performed in the connected authoring operation: unique candidate slug check (15), unique publication slug and URL check (9), canonical slug syntax, every candidate's nonempty supporting-publication resolution, required core text presence, and explicit nullable reporter/source fields. Every candidate is independent of published signal IDs, unregistered and confined to this source folder. These are structural checks, not TypeScript compiler or Zod runtime checks.

**TypeScript/compiler and full Zod schema validation were not run.** The current environment exposes GitHub contents/commits but no checked-out repository workspace with its installed dependencies, and the local shell cannot resolve github.com for cloning. Do not treat the structural checks as a substitute for running `pnpm exec tsc --noEmit` or the repository's schema validation/test scripts in a full checkout. CI status must be checked after committing.

## Integration decisions

All 15 candidates have completed integration-GitHub-corpus decisions; local PostgreSQL matching is delegated, not an editorial HOLD.

## Studio writing-signal contract audit (2026-12-06)

I re-read `studio/skills/writing-signal/SKILL.md` from integration PR #160 before this pass. Each candidate below was independently checked using only its own signal fields for evidence collection, context, concrete risk, false positives, remediation and verification; a manual content review is **not** an execution of an unfamiliar agent, and no production app was tested. Source-support links were checked against the pinned upstream Git tree.

| Candidate | Find evidence | Why it matters | False-positive boundary | How to verify a scoped fix | Outcome |
| --- | --- | --- | --- | --- | --- |
| `api-key-used-as-end-user-authentication` | Inspect project-key configuration + user/tenant authorization | Project-scoped key is not user identity | Per-user authenticated keys and public endpoints are distinct | Negative tests: key alone, wrong user, correct user | Manual standalone inspection: PASS, pending integration dedup |
| `api-gateway-backend-remains-publicly-accessible` | Compare gateway and direct origin invocation plus IAM | Gateway policy can be bypassed via public origin | Independent origin controls or intentionally public origin | Direct origin denied while gateway remains functional | Manual standalone inspection: PASS, pending integration dedup |
| `quota-metric-renamed-before-old-gateways-retire` | Compare all live API config metric references | Old gateway can fail quota service after renamed metric | No old config or no quota | Validate old/new routes during staged rollout | Manual standalone inspection: PASS, pending integration dedup |
| `operation-security-override-disables-quota-tracking` | Check root vs operation security alternatives and keys | Uncharged request traffic evades quota | Intentionally exempt operation | Test without key; inspect quota consumption | Manual standalone inspection: PASS, pending integration dedup |
| `operation-backend-path-translation-silently-changes-routing` | Trace operation mapping to actual backend path/query | Routing mismatch may alter endpoint or identifier | Intentional constant-address backend | Contract tests on parameterized paths | Manual standalone inspection: PASS, pending integration dedup |
| `statefulset-not-covered-by-effective-disruption-budget` | Match actual Pod labels against live PDB selectors | Voluntary evictions can undermine quorum | Single replica or other accepted availability strategy | Check disruptionsAllowed and maintenance scenario | Manual standalone inspection: PASS, pending integration dedup |
| `statefulset-counted-ready-without-readiness-probes` | Inspect Pod condition timing, PDB and app readiness | Replacement counted healthy before usable | Truly immediate readiness or equivalent gate | Controlled rollout checks readiness and PDB health | Manual standalone inspection: PASS, pending integration dedup |
| `database-write-and-event-publish-can-diverge` | Trace commit/ack crash windows and durable publication state | Committed write can lack event or phantom publish | Best-effort events or proven transactional feed | Fault injection at commit and publish boundaries | Manual standalone inspection: PASS, pending integration dedup |
| `consumer-replays-non-idempotent-side-effects` | Re-deliver message, crash after effect before ack | Duplicate irreversible side effects | Inherently idempotent calls or guaranteed downstream contract | Replay twice and ensure one logical effect | Manual standalone inspection: PASS, pending integration dedup |
| `transient-event-failure-is-acknowledged` | Inject transient failure and observe ack/retry | Successful ack drops unfinished event | Explicit best-effort discard contract | Confirm retry/backoff or safe DLQ routing | Manual standalone inspection: PASS, pending integration dedup |
| `agent-tool-egress-not-governed-by-authorization-policy` | Inventory outbound tool routes/identities and deny tests | Agent can call tools beyond authorization policy | No outbound tools or equivalent tool-host enforcement | Check forbidden tools denied with real runtime context | Manual standalone inspection: PASS, pending integration dedup |
| `evaluation-quality-gate-weakened-to-mask-regressions` | Diff rubric/threshold/dataset and failure cases | Acceptance gates conceal measured regressions | Documented independent criteria or label correction | Re-score unchanged baseline before/after changes | Manual standalone inspection: PASS, pending integration dedup |
| `integration-reports-success-while-steps-fail` | Inspect execution and required per-task states | A succeeded workflow can mask required task failure | Optional documented tasks may fail | Inject failure and verify business completion status | Manual standalone inspection: PASS, pending integration dedup |
| `dpop-private-key-exportable-in-client-code` | Inspect key-generation flags, JWK outputs and logs | Exportable DPoP key weakens sender constraint | Server HSM or other protected key boundary | Verify private export fails; signing still succeeds | Manual standalone inspection: PASS, pending integration dedup |
| `dpop-nonce-challenge-retries-with-stale-proof` | Simulate nonce challenge; inspect rebuilt proof | Stale proof or retry loop blocks token refresh | No nonce-capable token flow | One bounded fresh nonce retry then explicit error | Manual standalone inspection: PASS, pending integration dedup |

### Concrete corrections from this audit

- The draft signal set had `type: 'prebuilt'`, which is not a value in `signalSetTypeValues`; corrected to `big-tech`, typed against `SignalSetType`.
- API key signal now distinguishes a Google project-scoped gateway key from a deliberately issued user-bound API secret; otherwise the original title and remediation were false-positive prone.
- General event-delivery, evaluation and agent-tool signals no longer claim to require the upstream vendor's specific tool, and PDB/agent authorization applicability is not artificially restricted to microservices. The outbox signal now includes the database inspection area.
- Publication slugs now encode the complete skill name; publication titles use human-readable source descriptions; every source URL remains pinned to the verified commit SHA.

**Remaining contractual gap:** complete source-body/reference review is not achieved: 209 upstream `SKILL.md` bodies remain inventoried rather than reviewed. Neither full TypeScript build nor the runtime Zod schema tests ran in a project checkout. The 15 candidates pass this manual standalone/structural audit but must not be treated as a fully source-reviewed, CI-verified or catalog-deduplicated signal set.

## Completed integration review — 2026-12-06

Compared all 15 extracted candidates with other Google candidates and the current integrated Matt Pocock, Anthropic, OpenAI, Vercel, Addy Osmani, Trail of Bits and Superpowers candidates. Unmerged child PRs and PostgreSQL were not checked.

| Candidate | Decision | Canonical slug | Basis |
| --- | --- | --- | --- |
| `agent-tool-egress-not-governed-by-authorization-policy` | NEW | `agent-tool-egress-not-governed-by-authorization-policy` | Distinct failure mechanism |
| `api-gateway-backend-remains-publicly-accessible` | NEW | `api-gateway-backend-remains-publicly-accessible` | Distinct failure mechanism |
| `api-key-used-as-end-user-authentication` | NEW | `api-key-used-as-end-user-authentication` | Distinct failure mechanism |
| `consumer-replays-non-idempotent-side-effects` | NEW | `consumer-replays-non-idempotent-side-effects` | Distinct failure mechanism |
| `database-write-and-event-publish-can-diverge` | NEW | `database-write-and-event-publish-can-diverge` | Distinct failure mechanism |
| `dpop-nonce-challenge-retries-with-stale-proof` | NEW | `dpop-nonce-challenge-retries-with-stale-proof` | Distinct failure mechanism |
| `dpop-private-key-exportable-in-client-code` | NEW | `dpop-private-key-exportable-in-client-code` | Distinct failure mechanism |
| `evaluation-quality-gate-weakened-to-mask-regressions` | ENRICH | `ci-quality-gates-silenced-by-test-skips` | Evaluation rubric/gate weakening merged into existing quality-gate record |
| `integration-reports-success-while-steps-fail` | NEW | `integration-reports-success-while-steps-fail` | Distinct failure mechanism |
| `operation-backend-path-translation-silently-changes-routing` | NEW | `operation-backend-path-translation-silently-changes-routing` | Distinct failure mechanism |
| `operation-security-override-disables-quota-tracking` | NEW | `operation-security-override-disables-quota-tracking` | Distinct failure mechanism |
| `quota-metric-renamed-before-old-gateways-retire` | NEW | `quota-metric-renamed-before-old-gateways-retire` | Distinct failure mechanism |
| `statefulset-counted-ready-without-readiness-probes` | NEW | `statefulset-counted-ready-without-readiness-probes` | Distinct failure mechanism |
| `statefulset-not-covered-by-effective-disruption-budget` | NEW | `statefulset-not-covered-by-effective-disruption-budget` | Distinct failure mechanism |
| `transient-event-failure-is-acknowledged` | NEW | `transient-event-failure-is-acknowledged` | Distinct failure mechanism |

The evaluation candidate is removed, and the canonical `new skills/addy-osmani/candidates/ci-quality-gates-silenced-by-test-skips.ts` and its tracked insert incorporate AI-evaluation details and Google publication attribution. Its company-google membership is in Google's own handoff. Other close but distinct mechanisms include broker redelivery vs API idempotency claims, agent egress authorization vs approval hooks, PDB matching vs readiness, and broker acknowledgment vs workflow completion. All 9 publications use exact pinned URLs. See `curator-handoff/manifest.json` for operation paths, `SOURCE-COVERAGE.md` for partial source review. TypeScript/Zod execution not performed in GitHub-only runtime; the local curator and DB remain untouched.
