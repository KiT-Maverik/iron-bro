# Cloudflare skills source coverage

- Repository: [cloudflare/skills](https://github.com/cloudflare/skills), branch `main`, inspected commit `47dfc2ce969bf62acf8bc231198ade4bb02712e0` (2026-12-06). No moving HEAD was used for source review.
- Tree inventory at pinned SHA: **347 entries** (258 blobs and 89 trees); **24 `SKILL.md` files** found, retrieved and screened (closer content review for signal-bearing sources). **15 supporting reference files** selectively read; 205 source files occur under `/references/` in the tree, so this is **not** a claim that all reference files were read.
- License: root `LICENSE` is **Apache-2.0**; GitHub repository metadata concurs. No nested `LICENSE`, `NOTICE` or `COPYING` file appears in the pinned tree. External linked sites and docs may have different terms; only independent candidate descriptions and pinned source hyperlinks are retained.
- Also inspected: root `README.md` and pinned tree metadata. Source `rules/workers.mdc` and plugin configuration exist but were not used as candidate evidence. No upstream source directory or script is copied into this PR.

## SKILL.md inventory — all 24 examined

| Skill path (`skills/<name>/SKILL.md`) | Classification | Reason / contribution |
| --- | --- | --- |
| [`agents-sdk`](https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/agents-sdk/SKILL.md) | signal-producing | Agent internal queue retry exhaustion; examined queue-retries and durable-execution references |
| [`artifacts`](https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/artifacts/SKILL.md) | context-only | Product API, short-lived credentials and Git concurrency; no sufficiently distinct defect beyond recorded credential/idempotency candidates |
| [`basin`](https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/basin/SKILL.md) | context-only | Documentation router and product selection; lacks an independently evidenced code defect |
| [`cf-cli`](https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/cf-cli/SKILL.md) | context-only | CLI operation/how-to and Wrangler compatibility checks; no standalone candidate beyond binding/config issues |
| [`cloudflare-app-bootstrap`](https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/cloudflare-app-bootstrap/SKILL.md) | supporting | Remote/local binding isolation and secrets in deployment bootstrap; supporting evidence |
| [`cloudflare-email-service`](https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/cloudflare-email-service/SKILL.md) | context-only | Email sending setup, verification and deliverability; source mostly product-specific workflow |
| [`cloudflare-one-migrations`](https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/cloudflare-one-migrations/SKILL.md) | context-only | Migration methodology and enterprise policy mapping; not a focused application-code problem in this review |
| [`cloudflare-one`](https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/cloudflare-one/SKILL.md) | context-only | Access/Gateway identity and networking guardrails; no isolated code finding selected without a deployment-specific policy scenario |
| [`cloudflare`](https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/cloudflare/SKILL.md) | signal-producing | KV consistency/atomicity, Queue delivery, Workflows retries, Hyperdrive query freshness from linked references |
| [`durable-objects`](https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/durable-objects/SKILL.md) | signal-producing | Eviction, per-instance contention, concurrency gate and single-alarm semantics |
| [`flagship`](https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/flagship/SKILL.md) | signal-producing | Privileged provider credentials in browser and destructive rule-replacement automation |
| [`frameworks-on-cloudflare`](https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/frameworks-on-cloudflare/SKILL.md) | context-only | Framework adapter and CLI routing; current task mainly version-specific setup guidance |
| [`gateway-workers`](https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/gateway-workers/SKILL.md) | signal-producing | Required Gateway RPC entrypoint and original-destination continuation semantics |
| [`k2`](https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/k2/SKILL.md) | context-only | Beta product feature routing and quota documentation; no independent checked finding |
| [`nextjs-on-cloudflare`](https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/nextjs-on-cloudflare/SKILL.md) | context-only | Upstream vinext setup router and compatibility caveats; no invented general defect |
| [`sandbox-migrate-to-next`](https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/sandbox-migrate-to-next/SKILL.md) | signal-producing | Cross-version package/image compatibility migration |
| [`sandbox-next`](https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/sandbox-next/SKILL.md) | supporting | Preview SDK line and runtime contract for version-compatibility finding |
| [`sandbox-stable`](https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/sandbox-stable/SKILL.md) | supporting | Stable SDK line contrasted with preview contract |
| [`turnstile-spin`](https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/turnstile-spin/SKILL.md) | signal-producing | Mandatory backend Siteverify and context-bound validation |
| [`web-perf`](https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/web-perf/SKILL.md) | context-only | Metrics-based audit methodology rather than an independently supported specific defect |
| [`workers-best-practices`](https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/workers-best-practices/SKILL.md) | signal-producing | Streaming, async lifecycle, module state, bindings, secrets, fail-open errors and observability |
| [`workers-development`](https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/workers-development/SKILL.md) | supporting | Local simulation may use remote bindings; preview resource isolation |
| [`workers-profiling`](https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/workers-profiling/SKILL.md) | context-only | Measure real deployed CPU/heap profile; prescribes evidence workflow, not defect |
| [`wrangler`](https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/wrangler/SKILL.md) | signal-producing | Configuration/environment binding isolation and preview resource ownership |

## Supporting references actually inspected (15)

- [`skills/workers-best-practices/references/runtime-patterns.md`](https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/workers-best-practices/references/runtime-patterns.md)
- [`skills/workers-best-practices/references/configuration.md`](https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/workers-best-practices/references/configuration.md)
- [`skills/workers-best-practices/references/platform-apis.md`](https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/workers-best-practices/references/platform-apis.md)
- [`skills/durable-objects/references/rules.md`](https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/durable-objects/references/rules.md)
- [`skills/agents-sdk/references/queue-retries.md`](https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/agents-sdk/references/queue-retries.md)
- [`skills/agents-sdk/references/durable-execution.md`](https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/agents-sdk/references/durable-execution.md)
- [`skills/cloudflare/references/kv/gotchas.md`](https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/cloudflare/references/kv/gotchas.md)
- [`skills/cloudflare/references/kv/patterns.md`](https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/cloudflare/references/kv/patterns.md)
- [`skills/cloudflare/references/queues/gotchas.md`](https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/cloudflare/references/queues/gotchas.md)
- [`skills/cloudflare/references/queues/patterns.md`](https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/cloudflare/references/queues/patterns.md)
- [`skills/cloudflare/references/d1/gotchas.md`](https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/cloudflare/references/d1/gotchas.md)
- [`skills/cloudflare/references/hyperdrive/gotchas.md`](https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/cloudflare/references/hyperdrive/gotchas.md)
- [`skills/cloudflare/references/hyperdrive/patterns.md`](https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/cloudflare/references/hyperdrive/patterns.md)
- [`skills/cloudflare/references/workflows/gotchas.md`](https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/cloudflare/references/workflows/gotchas.md)
- [`skills/cloudflare/references/workflows/patterns.md`](https://github.com/cloudflare/skills/blob/47dfc2ce969bf62acf8bc231198ade4bb02712e0/skills/cloudflare/references/workflows/patterns.md)

## Omitted material and access

All 24 primary skills were accessible. Other linked references, product API pages, SDK types and executable scripts were **not exhaustively read or executed**: they are implementation references, not a license to assert that every product/API combination is defective. In particular, Cloudflare One migration tasks, CLI setup recipes, profiling workflows, general performance recommendations and newer product-selection guides were not converted into generic slogans. No current production account, pricing tier, deployed Worker, telemetry or upstream user-reported bug was assumed. The integration reviewer must verify each candidate's actual applicability and semantic uniqueness before accepting it.
