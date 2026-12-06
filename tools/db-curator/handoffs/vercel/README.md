# Vercel Labs Agent Skills — isolated DB Curator review handoff

**These are 128 provisional JSON proposals, not approved database changes.** They are tracked in `tools/db-curator/handoffs/vercel/pending/`, **outside** the real Git-ignored `tools/db-curator/pending/` queue. Do not copy or apply them wholesale.

## What the integration reviewer checked

- 40 standalone Vercel candidate seeds, 7 original pinned SKILL.md publications and 42 candidate-publication links. Pinned source SHA: `5a37a6329fbad3666c3207392a6a7c0110e92efb`.
- Every one of **78** source candidates already integrated in PR #160 was compared by slug, summary and problem: 46 Matt Pocock + 18 Anthropic + 14 OpenAI. `manifest.json` contains the exact 78-record comparison index and per-Vercel suspected overlapping mechanisms. A similarity in words alone was not treated as identity.
- Normalized all candidate and curator JSON to canonical `recommendations`; the original content remains a research hypothesis with contextual recommendations, not an automatic repair assignment.
- Existing canonical `company-vercel` set is type `big-tech`. Its proposed memberships replace the redundant new `vercel-agent-skills` community-set draft. No new set insert is staged.
- Static field/taxonomy, exact pinned source URL, unique slug, publication association and operation path checks passed. TypeScript and runtime Zod execution were not possible in the GitHub API workspace; the included source-local validator has been updated but not run here.

## High priority duplicate warning

**Vercel `deployment-token-exposed-in-command-arguments` ↔ OpenAI `cli-exposes-credentials-in-arguments-logs-or-fixtures` (HIGH).** The former is an instance of the latter's more general CLI credential exposure mechanism. The local DB agent should first verify whether the OpenAI source candidate is already represented in PostgreSQL or whether a preexisting canonical signal covers it. When equivalent, **discard the Vercel signal insert** and attach the Vercel CLI publication and `company-vercel` membership to that canonical signal, preserving existing source associations. Since the OpenAI candidate itself is editorial staging, it is **not guaranteed to exist in the database**.

Other lower-confidence related signals: `shareable-ui-state-kept-only-in-local-memory` versus OpenAI's MCP widget state; `sibling-views-maintain-divergent-copies-of-shared-state` versus MCP state and Vercel derived-state duplication; `server-action-mutation-without-object-authorization` versus MCP handler argument authorization; `request-scoped-data-held-in-server-module-state` versus Anthropic cross-request MCP-server reuse; `volatile-render-values-amplify-cache-regeneration` versus Anthropic prompt-prefix instability. These usually have different underlying failure mechanisms; do not over-merge.

Within Vercel, see manifest hints for raw React Native text versus numeric falsy JSX, useless 404 function invocations versus broad middleware matchers, oversized barrels versus eager optional components, source value mirroring versus sibling state copies, inaccessible control labels versus keyboard activation, and invalid browser storage content versus inaccessible Web Storage API. **All 39 candidates must also be checked against the live catalog**, including those with no suspected matches.

## Local DB Curator agent procedure

1. Query the actual PostgreSQL catalog through **read-only** `query_entities` to generate/page `signals__deduplication`; inspect candidate matches with `get_entity` using real UUIDs, optionally `signals__full`. Resolve already-staged/integrated candidates from the source folders; these may not be in PostgreSQL yet.
2. For **each Vercel candidate** record NEW / DUPLICATE / ENRICH / REJECT and the canonical slug/evidence. For DUPLICATE, **drop `signals/insert`**, remap verified `signal_publications` and `signal_set_members` links to the canonical slug; for ENRICH replace the insert with a reviewed partial `signals/update/<canonical-slug>.json`; for REJECT discard related operation drafts. No signal is automatically NEW just because no match is noted in this file.
3. Verify the 7 publication slugs **and exact pinned URLs** against DB publication identity; reuse existing publication records where available, deleting duplicated inserts and rewriting link keys accordingly. Confirm existing `company-vercel` and junction membership pairs. Do not create duplicate relation inserts, company sets or UUIDs.
4. Copy **only reviewed, selected** JSON into the actual ignored `tools/db-curator/pending/` on the local machine, preserving any other agent's pending changes. Verify that the target database has the `recommendations` migration applied, then run `list_pending_changes({tables:'all'})` and read-only `preview_changes({tables:'all'})` to inspect all dependencies and planId.
5. **Never run `apply_changes` absent separate explicit owner authorization** for the particular plan and target DB. PR merge itself does not authorize DB writes, migrations, or a production deployment.

One file = one strict JSON operation. Signal payloads intentionally omit `supportingPublications`, editorial provenance and DB-generated identity; the 42 publication links and 40 company-set links are separate slug-pair records.

## Canonical source-level deduplication — current integration state

The original 40 independently extracted proposals were reconciled **within the integration PR only**. **39 source-local candidates remain**, while 1 confirmed duplicate(s) were removed and their publications transferred to earlier canonical source files. This handoff now contains **128 provisional JSON operations**. The remaining association JSON uses canonical signal slugs and preserves company-test-set links; Addy Osmani's unregistered Legends membership remains a proposal in `new skills/addy-osmani/signal-set.ts`.

- `deployment-token-exposed-in-command-arguments` → `cli-exposes-credentials-in-arguments-logs-or-fixtures`.

For definitive IDs and link targets, use `new skills/INTEGRATION-DEDUPLICATION.json`. This directory is **not** the active MCP queue. Live PostgreSQL deduplication and all DB writes are separate tasks.
