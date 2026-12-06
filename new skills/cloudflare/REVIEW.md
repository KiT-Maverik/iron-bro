# Cloudflare source candidate editorial review handoff

All records in this folder are **draft** self-contained investigation hints, not confirmed defects or live catalog entries. Inspected source: `cloudflare/skills@47dfc2ce969bf62acf8bc231198ade4bb02712e0`. Each record has a full pinned provenance path, a per-signal direct publication slug, conditional detection, risk, remediation, verification and false-positive exceptions. No source author is designated a human reporter.

## Candidate-specific evidence (26)

| Candidate | Why the pinned source supports its inspection |
| --- | --- |
| [`unbounded-response-buffering-in-workers`](candidates/unbounded-response-buffering-in-workers.ts) | Workers runtime-patterns: body buffering can exhaust isolate memory; identify unbounded size. |
| [`untracked-asynchronous-work-after-worker-response`](candidates/untracked-asynchronous-work-after-worker-response.ts) | Workers runtime-patterns: dropped Promises can outlive invocation without waitUntil. |
| [`request-data-stored-in-reused-worker-module-state`](candidates/request-data-stored-in-reused-worker-module-state.ts) | Workers runtime-patterns: isolates reused across requests, global request state crosses invocation boundary. |
| [`worker-bindings-diverge-from-deployment-configuration`](candidates/worker-bindings-diverge-from-deployment-configuration.ts) | Workers configuration and Wrangler: names/types/resource IDs must match target environment. |
| [`worker-credentials-embedded-in-source-or-public-configuration`](candidates/worker-credentials-embedded-in-source-or-public-configuration.ts) | Workers configuration and app bootstrap: private credentials must not be in committed vars or browser output. |
| [`worker-failure-silently-bypassed-to-origin`](candidates/worker-failure-silently-bypassed-to-origin.ts) | Workers runtime-patterns: passThroughOnException bypasses Worker on failure. |
| [`production-worker-failures-lack-usable-traces`](candidates/production-worker-failures-lack-usable-traces.ts) | Workers configuration: logs and traces are separately configurable, including overrides and sampling. |
| [`durable-object-critical-state-kept-only-in-memory`](candidates/durable-object-critical-state-kept-only-in-memory.ts) | Durable Objects rules: isolate eviction loses memory; persist authoritative state. |
| [`unrelated-tenants-serialized-through-one-durable-object`](candidates/unrelated-tenants-serialized-through-one-durable-object.ts) | Durable Objects core: coordination unit should match actual entity, not always one global instance. |
| [`durable-object-concurrency-gate-held-over-external-io`](candidates/durable-object-concurrency-gate-held-over-external-io.ts) | Durable Objects core: blocking gate over network I/O can serialize unrelated requests. |
| [`durable-object-alarm-overwritten-by-independent-job`](candidates/durable-object-alarm-overwritten-by-independent-job.ts) | Durable Objects core: one alarm per instance; later setAlarm replaces prior wakeup. |
| [`eventually-consistent-kv-used-for-immediate-revocation`](candidates/eventually-consistent-kv-used-for-immediate-revocation.ts) | KV gotchas and patterns: stale/negative caching incompatible with instant security revocation. |
| [`non-atomic-kv-read-modify-write`](candidates/non-atomic-kv-read-modify-write.ts) | KV gotchas and patterns: check-then-create or read-modify-write lacks atomic update. |
| [`queue-consumer-repeats-non-idempotent-side-effects`](candidates/queue-consumer-repeats-non-idempotent-side-effects.ts) | Queues gotchas/patterns: at-least-once delivery can replay committed side effects. |
| [`queue-consumer-acknowledges-failed-message`](candidates/queue-consumer-acknowledges-failed-message.ts) | Queues gotchas: per-message acknowledgement/retry semantics and catch-and-return failure. |
| [`workflow-retry-repeats-non-idempotent-operation`](candidates/workflow-retry-repeats-non-idempotent-operation.ts) | Workflows gotchas/patterns: step retries can reapply an earlier committed operation. |
| [`hyperdrive-cached-query-used-as-fresh-authorization`](candidates/hyperdrive-cached-query-used-as-fresh-authorization.ts) | Hyperdrive gotchas/patterns: writes do not purge cached query results. |
| [`gateway-forward-policy-targets-worker-without-middleware-entrypoint`](candidates/gateway-forward-policy-targets-worker-without-middleware-entrypoint.ts) | Gateway Workers: named GatewayMiddleware extends WorkerEntrypoint, default fetch is insufficient. |
| [`gateway-continuation-used-to-reroute-request`](candidates/gateway-continuation-used-to-reroute-request.ts) | Gateway Workers: next() always forwards to original destination; fetch() is independent. |
| [`turnstile-frontend-only-verification`](candidates/turnstile-frontend-only-verification.ts) | Turnstile Spin: backend must call canonical Siteverify before protected operation. |
| [`turnstile-verification-ignores-hostname-or-action`](candidates/turnstile-verification-ignores-hostname-or-action.ts) | Turnstile Spin: check result.action and deployment-specific hostname as well as success. |
| [`feature-flag-server-token-exposed-in-browser-sdk`](candidates/feature-flag-server-token-exposed-in-browser-sdk.ts) | Flagship: browser-delivered credentialed provider makes nonpublic API token readable; Worker server binding avoids token embedding. |
| [`feature-flag-update-replaces-unrelated-targeting-rules`](candidates/feature-flag-update-replaces-unrelated-targeting-rules.ts) | Flagship: rollout/split/--rule operations replace existing rules rather than patching. |
| [`preview-worker-writes-to-production-binding`](candidates/preview-worker-writes-to-production-binding.ts) | Wrangler and app bootstrap: Preview/local bindings can point at production/remote resources. |
| [`agent-queue-retry-exhaustion-loses-required-work`](candidates/agent-queue-retry-exhaustion-loses-required-work.ts) | Agents SDK queue-retries reference: no built-in DLQ after retry exhaustion. |
| [`sandbox-worker-package-and-image-on-incompatible-lines`](candidates/sandbox-worker-package-and-image-on-incompatible-lines.ts) | Sandbox stable/next/migration: package line must agree with container image. |

## Internal overlap assessment

- **Queue redelivery vs Queue caught failures vs Workflow step retries vs Agents SDK terminal retries:** different lifecycle boundaries and different evidence tests; do not infer one from the others. All require a project-specific processing guarantee.
- **KV stale authorization vs KV lost updates vs Hyperdrive stale query:** eventual visibility, non-atomic updates, and database query caching are distinct failure mechanisms, even when symptoms resemble each other.
- **Durable Object volatile state vs global contention vs concurrency gate vs alarm replacement:** durability, routing, blocking and scheduling each have independent failure/reproduction criteria.
- **Turnstile frontend-only vs Siteverify context mismatch:** the first has no server-side validation; the second validates but accepts an unintended widget/action/hostname context.
- **Worker secret exposure vs Flagship browser token:** the latter is a platform-specific credential delivery path; integration reviewer may merge if a canonical generic credential-leak signal already covers it.
- **Gateway entrypoint vs Gateway continuation:** an invocation contract error versus a wrong-destination assumption.
- **Worker binding mismatches vs shared Preview bindings:** unavailable/misdeclared resources versus correctly named resources connected to the wrong trust boundary.

## Deliberate omissions

Documentation-only product selection, routine CLI usage, Cloudflare One migrations, artifactual coding examples without a generalizable failure, bare deprecated syntax and recommendations without observable harmful context are not made into signals. Some potential Cloudflare One networking or DLP policy errors are outside this Workers-focused candidate batch and require a particular network architecture before deriving an actionable code signal.

## QA and limitations

1. All 24 upstream `SKILL.md` files were retrieved and screened; evidence-bearing skills received closer analysis, with 15 selected supporting references read at the stated pinned SHA; the root license and README were checked. See [SOURCE-COVERAGE.md](SOURCE-COVERAGE.md).
2. Every candidate independently describes its affected scope, the inspectable evidence, consequences, a proportionate correction, how to test it and legitimate false positives. Source text was independently written, not copied into candidate records.
3. Candidate registry remains source-local and **unregistered**. The proposed signal set is a draft only. No database import, UUID/index generation, change outside this folder or cross-source/catalog deduplication was attempted.
4. Structural invariants: 26 distinct lowercase candidate slugs; 13 distinct pinned `PublicationSeed` URLs; every supporting publication slug resolves; required seed fields, six facets, architectureStyles, reporter null and AI source checked in the source-local structural audit.
5. **Compiler/schema tests:** `npm exec -- tsc --noEmit -p 'new skills/cloudflare/tsconfig.json'` and `npm exec -- tsx 'new skills/cloudflare/validate.ts'` were **not executed**: this execution environment has no checked-out Iron Bro workspace or installed project dependencies, and cannot clone from GitHub. Type shapes were inspected from `db-migrations/types.ts` and the publication schema; full TypeScript/schema verification remains a required integration CI gate.
6. **Reviewer decisions outstanding:** all 26 remain **HOLD (unreviewed)** pending external catalog/source deduplication. Assign NEW, DUPLICATE, ENRICH, REJECT or HOLD per integration protocol and record canonical targets before integrating.

## Follow-up writing-signal contract audit (2026-12-06)

- Compared the 26 draft records against `studio/skills/writing-signal/SKILL.md` on the integration branch. Each has a problem-oriented name/slug, context-sensitive failure mechanism, causal and conditional consequences, inspection steps and false-positive checks, a proportionate fix with verification, and independent exceptions. This is an editorial review of candidate text, **not** a guarantee that all findings apply in any particular project.
- Corrected the Flagship token candidate to distinguish the TypeScript client provider's potential credential exposure from Worker server-side binding evaluation; severity must derive from verified effective token permissions, not SDK names alone.
- Changed the proposed set type from `community` to `other` because the source is an official vendor-maintained skills repository, not a community-contributed catalog. Set is still unregistered.
- Added source-local `tsconfig.json` and an executable Zod/reference integrity audit (`validate.ts`) for reviewers to run once generated schema files and dependencies are available. The existing `npm run catalog:check-types` only covers `db-migrations` and `shared/db` and does not automatically typecheck this candidate folder.
- Remaining risks for integration reviewer: some candidates may be semantically redundant with published cross-platform signals, especially credential exposure, idempotency, and observability; no cross-source or catalog-wide semantic check was undertaken here under the integration protocol.
