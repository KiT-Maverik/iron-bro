# Anthropic DB Curator — provisional handoff

**Review first; do not copy or apply as a batch.** The 82 JSON files under `pending/` here are **proposed** operations for the separate local-DB reviewer. This is **not** the active MCP queue `tools/db-curator/pending/`, which remains Git-ignored. No PostgreSQL query or write was made.

Source: Anthropic Agent Skills at pinned SHA `c82f95bc9d46711013adb11f692bcd915f559ce0`, PR #162. Compared against the 46 candidate names in integration PR #160, with targeted source-mechanism checks. The repository's historical `unbounded-collection-api-response` seed (API-001) was also examined. No claim about current DB uniqueness is made.

## Important duplicate hypotheses

- `agent-skill-description-omits-invocation-context` ↔ `weak-skill-invocation-trigger`: **high confidence** same discovery/activation mechanism.
- `agent-skill-references-required-but-not-discoverable` ↔ `hidden-mandatory-agent-instructions` / `orphaned-agent-context-pointer`: **high/medium** overlap in required secondary instructions and resource reachability.
- `mcp-collection-tool-has-no-bounded-continuation` ↔ historical `unbounded-collection-api-response`: **high** potential canonical duplicate; confirm actual DB record.
- `agent-evaluation-assertions-do-not-discriminate-failure` ↔ `tautological-test` / `non-independent-test-oracle`: **medium/low** related mechanism; non-discriminating grading may remain independently investigable.
- `agent-loop-treats-interrupted-generation-as-success` ↔ `non-exhaustive-agent-completion-criteria`: **low**; protocol stop-reason bug and vague completion guidance are typically distinct.

See `manifest.json` for **all 18** candidates. Others also require live DB matching: no warning is not proof of novelty.

## Instructions for local DB Curator agent

1. Use `query_entities` to generate and page `signals__deduplication`; use `get_entity` by real UUID for likely matches and `signals__full` selectively. Compare failure mechanism, applicability and detection against these source candidates **and** the current integration branch. Check that the target PostgreSQL schema actually has the `recommendations` column.
2. Assign each candidate NEW, DUPLICATE, ENRICH or REJECT (or explain remaining HOLD), recording canonical signal slug and supporting evidence. For DUPLICATE **discard its signal insert** and remap publication/set links to canonical slug; for ENRICH replace insert with reviewed **partial** `signals/update/<canonical-slug>.json`, preserving identity and existing rich content. Parent candidates aren't necessarily stored in DB yet.
3. Check each of 11 publication URLs against the DB, reusing existing slugs and dropping repeated inserts. Check preexisting publication and `company-anthropic` set memberships. Drop all duplicate relationship inserts. Do **not** create a new Anthropic set.
4. Copy **only approved and reconciled** JSON operations into the true local ignored `tools/db-curator/pending/`, without overwriting other changes. `list_pending_changes({tables:'all'})` then **read-only** `preview_changes({tables:'all'})` to inspect conflicts/dependency order and obtain a planId.
5. **Never** call `apply_changes` absent separate, explicit owner authorization for the reviewed plan and target database.

The JSON objects use the current `tools/db-curator/src/schema.ts` allowlist: no UUIDs, generated indexes, `provenance`, `supportingPublications` or `setSlugs` inside signal inserts. Relations use slug pairs. Static field, enum, uniqueness and source-link checks passed; full runtime Zod validation and actual MCP preview are delegated to the local agent.

## Canonical source-level deduplication — current integration state

The original 18 independently extracted proposals were reconciled **within the integration PR only**. **17 source-local candidates remain**, while 1 confirmed duplicate(s) were removed and their publications transferred to earlier canonical source files. This handoff now contains **82 provisional JSON operations**. The remaining association JSON uses canonical signal slugs and preserves company-test-set links; Addy Osmani's unregistered Legends membership remains a proposal in `new skills/addy-osmani/signal-set.ts`.

- `agent-skill-description-omits-invocation-context` → `weak-skill-invocation-trigger`.

For definitive IDs and link targets, use `new skills/INTEGRATION-DEDUPLICATION.json`. This directory is **not** the active MCP queue. Live PostgreSQL deduplication and all DB writes are separate tasks.
