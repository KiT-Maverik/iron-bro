# OpenAI Skills — candidate editorial handoff

**Status:** 14 unregistered, source-backed proposals only; editorial acceptance, published-catalog matching and integration decisions have **not** occurred. Source commit: `49f948faa9258a0c61caceaf225e179651397431` (2026-12-06). The upstream pinned README calls this repository deprecated.

## Candidate-to-source evidence and differentiation

| Candidate | Narrow source basis / evidence needed in a real project |
| --- | --- |
| `overbroad-skill-trigger-routes-unrelated-tasks` | skill-creator: discovery frontmatter controls triggering; verify description/body mismatch and negative routing cases |
| `cli-exposes-credentials-in-arguments-logs-or-fixtures` | cli-creator: secret-bearing CLI flags, sanitized browser request notes, diagnostics/redaction |
| `cli-json-contract-breaks-on-error-paths` | cli-creator + agent-cli-patterns: stable JSON, nonzero exit status, programmatic errors |
| `installed-cli-depends-on-source-repository-directory` | cli-creator: install/PATH and cross-directory smoke tests, fixture resource lookup |
| `browser-agent-acts-on-stale-element-snapshot` | playwright: refresh snapshots before using transient element references |
| `browser-qa-signoff-skips-visible-state-coverage` | playwright-interactive: QA inventories, reversible states, viewport fit and user-visible claims |
| `critical-widget-state-exists-only-in-client-memory` | chatgpt-apps state sync: model-visible snapshots, client-only state, server source of truth |
| `side-effecting-agent-tools-are-not-retry-safe` | chatgpt-apps state sync: retries and explicit non-idempotent behavior |
| `mcp-tool-metadata-misrepresents-side-effects` | chatgpt-apps app contract: honest tool descriptor/annotations and correct tool surface |
| `deployment-binds-loopback-instead-of-platform-interface` | render-deploy post-deploy checks: ingress, 0.0.0.0:$PORT, reachable health endpoint |
| `sensitive-code-has-no-current-knowledgeable-owner` | security-ownership-map: active maintainer coverage vs sensitive file hotspots and git history |
| `security-threat-model-omits-runtime-trust-boundary` | security-threat-model: actual entry points, trust edges, auth/validation controls and realistic attackers |
| `agent-platform-migration-silently-drops-behavior` | migrate-to-codex + differences: unsupported hooks/permissions/MCP semantics and validation reports |
| `ci-fix-proposed-without-failing-job-evidence` | gh-fix-ci: fetch matching checks/job logs before scoped remediation |

## Internal overlap analysis

- CLI trio: credential exposure is a security breach surface; inconsistent --json failures break agent automation; installed-directory assumptions are packaging portability. Different detection/evidence and remediation.
- MCP trio: unsynchronized authoritative state concerns data reconciliation; retry safety concerns duplicate writes; misleading annotations concern advertised tool semantics and authorization expectations. These can coexist independently.
- Browser pair: stale snapshot IDs may hit wrong elements even when a single test exists; inadequate QA state/viewport coverage can persist with valid locators.
- CI diagnostics and agent migration are separate lifecycle failures; deployment port binding and ownership gaps are separately observable.
- No internal candidate title/slug or source-publication URL duplicates are intended. Cross-source/catalog semantic dedup belongs to integration review; do not treat this stage as an accepted set.

## Agent-only acceptance review applied to all 14

Each drafted signal states (1) an applicability boundary and project-specific failure mechanism, (2) inspection inputs and a reproduction or corroboration protocol, (3) false-positive and intentional-alternative conditions, (4) causal risk if unaddressed, (5) proportionate remediation plus verification. Source author endorsement is not implied. Risk and causality remain conditional on the actual system.

## Verification and unresolved work

- Source inventory: 44 SKILL.md at exact pinned tree; 8 supporting reference documents examined, 44 skill license files indexed and individually classified. 14 candidates cite 10 unique SKILL.md publications with pinned 40-character commit URLs.
- Programmatic candidate shape, taxonomy, slug/URL uniqueness, publication resolution and staged-file scope checks are to be recorded in the final completion comment. No schema runtime or TypeScript compiler success is claimed from source inspection alone.
- **TypeScript project build / schema parse not executed:** this session can read/write the remote repository via GitHub connector but has no executable checkout with the project's dependencies; the generic local `tsc` binary does not have the repository sources or installed workspace modules to resolve the actual types. Validate with repository package scripts after checkout or use CI; do not mark types as passed without execution.
- Scope limitation: remaining Cloudflare-specific and framework-specific references were indexed but not exhaustively analyzed; see `SOURCE-COVERAGE.md`.
- Next stage (integration owner only): compare each candidate against targeted canonical signal searches and Matt Pocock candidates, assign NEW/DUPLICATE/ENRICH/REJECT/HOLD with target mapping, check full type/schema validation, and merge only into the designated integration parent. No database import permitted in this child PR.

## Completed static checks (2026-12-06)

- Examined the pinned Git tree: 1,030 entries, 783 blobs, 44 SKILL.md files; directory licenses recorded for all 44, with 8 selected supporting references actually read.
- Generated 14 candidates with `satisfies PublishedSignalSeed`, complete required field keys, nonempty problem/evidence/remediation/exception strings, legal category and area vocabulary, explicit `source: 'ai'` and `reporter: null`, and exact 40-character provenance SHA. Checked the candidate object literals by parsing their JSON-compatible values; this is a structural check, not TypeScript compilation.
- Checked 10 publication records for unique slugs and URLs and immutable direct `SKILL.md` links; confirmed the candidate registry imports match all 14 candidate filenames and the draft set lists the same 14 slugs. Publication slug resolution was checked against the candidate records.
- Remote source-only staging: no database writes, no global registry edits, no generated UUIDs. TypeScript compilation and Zod validation **not run**, because this environment has no executable checkout or installed monorepo dependencies. Obtain actual compiler/schema results in CI or a checked-out workspace before editorial acceptance.

## Integration review addendum — local DB Curator delegation

The current Studio signal requirements SR-001–SR-014 have been rechecked across all 14 candidate objects. Every candidate now uses `recommendations` (plural), not the legacy `remediation` key; the negative-trigger alternative in the overbroad-skill candidate was removed because it is an independently investigable opposite failure mode. The original upstream source was verified at the pinned SHA, with 10 accessible cited SKILL.md documents. No source prose was bulk-copied.

Compared all 46 Matt Pocock parent candidate slugs and 18 Anthropic PR #162 candidate slugs, reading selected relevant full records. [DB Curator handoff](../../tools/db-curator/handoffs/openai/README.md) provides 52 **provisional** JSON drafts, one [manifest decision](../../tools/db-curator/handoffs/openai/manifest.json) per candidate and graded duplicate hints. These are outside the real ignored MCP queue. All 14 decisions remain **HOLD** for second-agent PostgreSQL matching; no claim of new canonical identities, approvals or DB changes. Existing corporate set `company-openai` is `ai-providers` and is used only for proposed memberships.

The static source/JSON consistency, original pinned publication URL resolution, unique slugs, allowlisted persisted fields, and 52 unique file paths were checked. Actual TypeScript compilation, Zod runtime validation and MCP preview are unavailable in the repository API workspace. `apply_changes` not called. PR remains Draft until external review/CI completion.

## Integration-level confirmed duplicates — resolution

The earlier source-extraction review table documents **14 original proposed ideas**. It is historical context, not the active candidate registry. Following semantic comparison with previously integrated candidate files, **1 duplicates were physically removed** from this source; **13 unique candidate files remain**. Canonical source records now include their supporting publication slugs, and the source's test-set manifest retains membership under the surviving slug.

- `mcp-tool-metadata-misrepresents-side-effects` → [`mcp-tool-annotations-conflict-with-side-effects`](../anthropic/candidates/mcp-tool-annotations-conflict-with-side-effects.ts). Original file deleted; source publications transferred and test-set membership points to retained canonical.

The source-local DB Curator draft `pending/signals/insert` entries for the removed slugs have been deleted; publication and existing-set association JSON is remapped to canonical slugs. No live PostgreSQL read or write occurred. Full resolver map: `new skills/INTEGRATION-DEDUPLICATION.json`.
