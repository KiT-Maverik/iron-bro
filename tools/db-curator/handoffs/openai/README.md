# OpenAI Codex Skills → DB Curator (review-only)

**Do not apply this folder as-is.** The `pending/` directory here contains **51 version-controlled, provisional JSON drafts**, outside the real ignored `tools/db-curator/pending/` queue. All 13 candidate decisions are **HOLD for live PostgreSQL deduplication**, delegated to a separate agent. No database query, preview, write, or actual queue population has occurred.

- **Source:** `openai/skills` pinned at `49f948faa9258a0c61caceaf225e179651397431`. The underlying 14 standalone source candidates live in `new skills/openai/candidates/` with 10 individually verified pinned `SKILL.md` publication URLs.
- **Operations:** 13 signals/insert, 10 publications/insert, 13 signal_publications/insert, and 13 signal_set_members/insert. Signal payloads exclude TypeScript-only `supportingPublications`, provenance, source metadata, generated IDs/indexes and category-number display codes. All use `recommendations`.
- **Corporate set:** `company-openai` is already registered in the parent with type `ai-providers`. Only membership proposals are included, no new signal set.

## Duplicate hints (not DB findings)

- **High:** `mcp-tool-metadata-misrepresents-side-effects` ↔ Anthropic PR #162 `mcp-tool-annotations-conflict-with-side-effects`. Related: `mcp-tool-description-misrepresents-contract`.
- **Medium:** `browser-agent-acts-on-stale-element-snapshot` ↔ Anthropic `browser-test-selectors-invented-without-rendered-state-check`; snapshot reuse vs guessed locator could be different issues.
- **Medium:** `overbroad-skill-trigger-routes-unrelated-tasks` ↔ Matt `weak-skill-invocation-trigger` / Anthropic `agent-skill-description-omits-invocation-context`. False-positive skill invocation differs from under-invocation.
- **Medium:** `ci-fix-proposed-without-failing-job-evidence` ↔ Matt `unreproduced-regression-fix`; `installed-cli-depends-on-source-repository-directory` ↔ Matt `hidden-interface-preconditions`.
- **Low:** `cli-json-contract-breaks-on-error-paths` ↔ Anthropic `mcp-structured-output-disagrees-with-declared-schema`; `agent-platform-migration-silently-drops-behavior` ↔ Matt `lossy-agent-handoff`; `browser-qa-signoff-skips-visible-state-coverage` ↔ Matt `test-verification-side-channel`; `side-effecting-agent-tools-are-not-retry-safe` ↔ Anthropic `mcp-tool-annotations-conflict-with-side-effects`.

The **other signals** also require live catalog comparison: existing secrets, idempotency, listener, code ownership, and threat-modeling entries may already exist. See `manifest.json` for all 14 decisions and suspected matches.

## Instructions to local database agent

1. Use read-only `query_entities` to generate/page `signals__deduplication`; inspect likely matches via `get_entity` using *real UUIDs*, optionally `signals__full`. Compare engineering failure mode, detection, consequences and valid exceptions, not title alone. Also consider unmerged Matt and Anthropic candidate proposals.
2. Assign **NEW / DUPLICATE / ENRICH / REJECT** to every candidate with canonical slug, evidence and selected publications. For DUPLICATE, remove candidate signal insert and remap only *new* publication/company-set links to canonical slug. For ENRICH, use a field-limited `signals/update/<existing-slug>.json` after reading the full existing entity. For REJECT discard its associated files.
3. Match the 10 source publications by pinned **URL**, type and slug; reuse canonical slugs and drop repeated publication inserts. Remove already-existing memberships/links. Do not create a second OpenAI set.
4. Copy **only vetted selected** JSON operations to the actual `tools/db-curator/pending/` on the local machine without overwriting other agents' files. Confirm the PostgreSQL `recommendations` migration has been applied, run `list_pending_changes({tables:'all'})` then read-only `preview_changes({tables:'all'})`.
5. **No `apply_changes` without the owner's explicit separate authorization** for the target DB and fingerprinted preview plan.

Static JSON shape, unique keys, source resolution and file path checks pass; full TypeScript compilation, Zod runtime checks and DB-backed preview have not been executed here.

## Canonical source-level deduplication — current integration state

The original 14 independently extracted proposals were reconciled **within the integration PR only**. **13 source-local candidates remain**, while 1 confirmed duplicate(s) were removed and their publications transferred to earlier canonical source files. This handoff now contains **51 provisional JSON operations**. The remaining association JSON uses canonical signal slugs and preserves company-test-set links; Addy Osmani's unregistered Legends membership remains a proposal in `new skills/addy-osmani/signal-set.ts`.

- `mcp-tool-metadata-misrepresents-side-effects` → `mcp-tool-annotations-conflict-with-side-effects`.

For definitive IDs and link targets, use `new skills/INTEGRATION-DEDUPLICATION.json`. This directory is **not** the active MCP queue. Live PostgreSQL deduplication and all DB writes are separate tasks.
