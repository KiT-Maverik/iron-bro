# Google source candidates — handoff

Source: `google/skills`, `main` commit `7507b18716900c8487958108079091f1fd7d86c2`. 15 independent draft signal candidates from 9 source skills; 9 unique source publication URLs. This is **not** cross-source semantic dedup or permission to import. See `SOURCE-COVERAGE.md` for exhaustive path inventory and the incomplete source-review caveat.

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

Every candidate remains **HOLD (pending integration review)** until independently compared by the integration reviewer against the Matt Pocock source, previously integrated sources and published Iron Bro catalog using compact indexes and targeted lookup. No full-catalog scan was performed. The reviewer must assign NEW / DUPLICATE / ENRICH / REJECT / HOLD and record canonical targets before any child PR merge. Source inventory is still incomplete, so an editorial decision is not implied by any candidate's presence.
