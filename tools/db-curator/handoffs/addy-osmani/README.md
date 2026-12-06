# Addy Osmani / local DB Curator — review-first handoff

**Do not copy these 79 provisional operations as a batch into the active MCP queue.** Tracked `tools/db-curator/handoffs/addy-osmani/pending/` is **not** the ignored local `tools/db-curator/pending/`. The other agent must use live PostgreSQL to decide NEW / DUPLICATE / ENRICH / REJECT for **every** signal before copying only approved operations.

## Evidence and comparison

- Source: `addyosmani/agent-skills` at immutable `57d90c8b288b6d87787e6451f24af6e095ef4488`; root MIT license (Addy Osmani copyright), with 18 directly verified pinned original `SKILL.md` publication URLs and 24 independently authored hypotheses. Source inventory: 26 inspected skill entrypoints and 11 supplemental references.
- All 19 signal objects have current `recommendations` (not `remediation`), strict allowlisted persistent fields, supported taxonomies and individually linked publication slugs. Original provenance is in TypeScript and editorial metadata, **never** in signal entity JSON.
- All **118 integration-parent candidate slugs** were compared (46 Matt Pocock / 18 Anthropic / 14 OpenAI / 40 Vercel). See manifest's `comparedCandidateIndex` and per-candidate `possibleMatches`; cross-source similarity is not proof of canonical duplication.
- Proposed operations: **19 signal inserts, 18 publication inserts and 42 signal-publication links**. No set or set membership insert.

## Highest-confidence duplicate candidates

- `bug-fix-omits-failing-reproduction` ↔ Matt `unreproduced-regression-fix`: near-identical inability to establish old broken/new fixed behavior.
- `agent-session-resumed-with-stale-task-state` ↔ Matt `lossy-agent-handoff`: missing verified task state across agent sessions.
- `interactive-controls-not-keyboard-operable` ↔ Vercel `clickable-nonsemantic-element-without-keyboard-operation`: check whether broader composite-widget cases warrant any distinct information.
- `tests-assert-mock-calls-instead-of-outcomes` ↔ Matt `internal-collaborator-mocking`, `implementation-coupled-test`: test asserts mock choreography rather than user contract.
- `documented-quality-bar-not-executed-in-ci` ↔ Matt `missing-automated-quality-guardrails`: absent or unenforced repository quality gates.

Other meaningful overlap hypotheses: `unbounded-list-endpoint` ↔ Anthropic `mcp-collection-tool-has-no-bounded-continuation` and historical API-001 `unbounded-collection-api-response` (check live catalog); `critical-images-oversized-for-display` ↔ Vercel `full-resolution-images-downloaded-for-small-list-cells`; `non-atomic-idempotency-key-claim` ↔ OpenAI `side-effecting-agent-tools-are-not-retry-safe`. A single general signal may already cover narrow variants. All **other** candidates need live DB matching even without a recorded hint.

## Legends — proposal, not DB operations

This is Addy Osmani's independently authored repository. O'Reilly lists his engineering leadership and books including *Learning JavaScript Design Patterns*. `new skills/addy-osmani/signal-set.ts` proposes **`legend-addy-osmani`**, type `legend`; evidence is in `SOURCE-ATTRIBUTION.json`. It is **unregistered and unapproved**, so this package deliberately does **not** contain `signal_sets/insert` or `signal_set_members/insert` JSON. Obtain separate editorial approval to add set and membership operations. Do **not** add `company-google` merely based on employer biographical facts.

## Instructions for DB Curator agent

1. Query read-only `signals__deduplication` via `query_entities`, page and inspect likely full records with `get_entity` (real UUIDs) or `signals__full`. Compare detection mechanism and scope against both the live DB and the **118 integrated source candidates**, which may not be imported yet.
2. Assign NEW, DUPLICATE, ENRICH or REJECT and canonical slug per source candidate. **DUPLICATE**: discard signal insert, remap only novel publication links to canonical; **ENRICH**: replace signal insert with a partial `signals/update/<canonical-slug>.json` only after inspecting the existing full record; **REJECT**: remove all related proposed operations.
3. Match **18 publications** by URL/type/slug; reuse existing canonical publication records; discard duplicate inserts and relation pairs. Do not create an unapproved Legends set.
4. Move **only approved deduplicated JSON** into the real ignored `tools/db-curator/pending/` on the local operator's machine without clobbering others. Confirm deployed `recommendations` schema, then run `list_pending_changes({tables:'all'})` and read-only `preview_changes({tables:'all'})` and verify fingerprint.
5. `apply_changes` requires **separate explicit owner authorization** for this database and specific plan. No database mutation, migration or MCP preview occurred in this PR.

Static checks for required fields, allowed schema keys, unique slugs/source URLs, all 42 valid relations and all 84 unique file paths passed. Actual TypeScript/Zod runtime tests were not possible with GitHub API-only workspace.

## Canonical source-level deduplication — current integration state

The original 24 independently extracted proposals were reconciled **within the integration PR only**. **19 source-local candidates remain**, while 5 confirmed duplicate(s) were removed and their publications transferred to earlier canonical source files. This handoff now contains **79 provisional JSON operations**. The remaining association JSON uses canonical signal slugs and preserves company-test-set links; Addy Osmani's unregistered Legends membership remains a proposal in `new skills/addy-osmani/signal-set.ts`.

- `bug-fix-omits-failing-reproduction` → `unreproduced-regression-fix`.
- `agent-session-resumed-with-stale-task-state` → `lossy-agent-handoff`.
- `tests-assert-mock-calls-instead-of-outcomes` → `internal-collaborator-mocking`.
- `documented-quality-bar-not-executed-in-ci` → `missing-automated-quality-guardrails`.
- `interactive-controls-not-keyboard-operable` → `clickable-nonsemantic-element-without-keyboard-operation`.

For definitive IDs and link targets, use `new skills/INTEGRATION-DEDUPLICATION.json`. This directory is **not** the active MCP queue. Live PostgreSQL deduplication and all DB writes are separate tasks.
