# DB Curator handoff for reviewed source signal candidates

**Source of truth:** local MCP from merged PR #159, `tools/db-curator/README.md`, `tools/db-curator/src/schema.ts`, `tools/db-curator/src/queue.ts`, `tools/db-curator/src/relationships.schema.ts`. Reinspect these on the latest integration parent because contracts can evolve. The author's `PublishedSignalSeed` and `PublicationSeed` TypeScript files remain the reviewable editorial sources; they are **not** automatically discovered by the MCP.

## Distinct formats and where they live

| Purpose | Tracked staging, source PR | Local queue consumed by MCP |
| --- | --- | --- |
| NEW signal | `new skills/<source-key>/curator-handoff/pending/signals/insert/<slug>.json` | `tools/db-curator/pending/signals/insert/<slug>.json` |
| ENRICH existing signal | `.../signals/update/<canonical-slug>.json` | `tools/db-curator/pending/signals/update/<canonical-slug>.json` |
| New source publication | `.../publications/insert/<publication-slug>.json` | `tools/db-curator/pending/publications/insert/<publication-slug>.json` |
| New signal ↔ publication link | `.../signal_publications/insert/<unique-filename>.json` | `tools/db-curator/pending/signal_publications/insert/<unique-filename>.json` |
| New signal ↔ set link | `.../signal_set_members/insert/<unique-filename>.json` | `tools/db-curator/pending/signal_set_members/insert/<unique-filename>.json` |
| Approved new signal set | `.../signal_sets/insert/<set-slug>.json` | `tools/db-curator/pending/signal_sets/insert/<set-slug>.json` |

All files are **one JSON object each** (not JSONL or TS modules). Keep the full `curator-handoff/pending/` subtree in the individual source PR under its own `new skills/<source-key>/`. The actual `tools/db-curator/pending/` is **Git-ignored**; committing a PR does not populate it. Never attempt to make that directory tracked or copy a whole unreviewed candidate collection into it.

## Transform only approved editorial outcomes

1. **NEW:** create a validated `signals/insert/<slug>.json` with the **canonical `recommendations` field** and only the allowlisted `signals` entity columns. The slug and filename must match. Do **not** include catalog-owned `id`, `index`, category code, timestamps, reporter user ID, rating/weight, or file-specific metadata.
2. **ENRICH:** for an existing canonical signal, stage `signals/update/<existing-slug>.json` containing **only fields that actually need changing**. Its filename identifies the existing slug; the payload must not attempt to change `slug` or `category`. Review existing content first; preserve established identity and information.
3. **DUPLICATE:** do **not** create a `signals/insert` file. If the only contribution is a new source, stage just its publication and link. Do not overwrite the existing signal with an unchanged or weaker copy.
4. **REJECT/HOLD:** no queue operation; retain the editorial decision/evidence separately. Resolve `HOLD` before automatic child-PR merge when it blocks content acceptance.
5. **Source bibliography:** `supportingPublications` is a **TypeScript editorial field of publication slugs**, not a column in `signals` and not allowed in strict curator `signals` JSON. Convert it to distinct `publications/insert/<slug>.json` **only if the publication is absent**, plus individual `signal_publications/insert/<unique-filename>.json` links. Reuse existing publication slug and check canonical URL identity so a previously registered source is not inserted twice. A `PublicationSeed` can supply supported metadata. Preserve the original pinned GitHub URL and verified bibliography.
6. **Set memberships:** independently stage `signal_set_members/insert/<unique-filename>.json` with `setSlug` and `signalSlug`. Use existing canonical set when available; create `signal_sets/insert` only if its **new identity/type has been reviewed and authorized**, not because a source is corporate or a legend.
7. **Provenance stays editorial:** `provenance`, `sourcePath`, `setSlugs`, candidate decision maps and reviewer notes belong **outside** strict entity JSON. No new schema or DB migration is required just to create a reviewed handoff.

For clarity, a *partial illustrative* NEW signal entity payload (populate additional applicable facets and independently validate every required field before staging):

```json
{
  "slug": "example-agent-context-drift",
  "name": "Agent Context Drift",
  "summary": "Outdated agent context can produce changes inconsistent with the current project state.",
  "source": "ai",
  "category": "AIE",
  "areas": ["backend"],
  "problem": "A long-running agent uses context that no longer represents the current repository state.",
  "consequences": "If the context remains stale, the agent may modify superseded interfaces or produce integration conflicts.",
  "detection": "Compare the agent's referenced interfaces and assumptions with the checked-out source and its recent changes; distinguish intended backward-compatible interfaces.",
  "recommendations": "Refresh the relevant current source and explicit task constraints before making dependent changes; evaluate tradeoffs against additional context cost.",
  "exceptions": "Pinned, immutable source snapshots are valid when all dependent work is intentionally isolated to that version."
}
```

A publication entity file may contain:

```json
{ "slug": "original-skill-doc", "type": "article", "title": "Original skill document", "url": "https://github.com/OWNER/REPO/blob/PINNED_SHA/path/SKILL.md" }
```

A separate link file may contain:

```json
{ "signalSlug": "example-agent-context-drift", "publicationSlug": "original-skill-doc" }
```

Do not treat these examples as real reviewed or ready-to-import content.

## Discovery and execution protocol

The local DB Curator supports `query_entities`, `get_entity`, `list_pending_changes`, `preview_changes`, `apply_changes`. For initial catalog matching, generate `signals__deduplication`, then paginate its compact snapshot (1–50 rows), and use `get_entity` by real UUID for candidate matches. Compare with already-integrated candidate source files separately; they are not included in DB index snapshots. Generate `signals__full` only when complete no-truncation metadata is necessary. Existing `publications__compact` may omit URLs; use `get_entity` on plausible matches to verify exact identity.

The curator processes only `tools/db-curator/pending/<table>/<insert|update>/<key>.json` **on the local machine**. An operator/local agent must explicitly copy **selected reviewed** artifacts from source staging without overwriting queued operations for other reviews. Use `list_pending_changes({tables:'all'})` to inspect the union, then **read-only** `preview_changes({tables:[...]})` with every required dependent table selected. The tool returns a fingerprinted `planId`. `apply_changes({tables:[...],planId})` must only be called with **specific owner authorization for that target database and reviewed plan**. Never automatically apply during an editorial PR merge. After commit, inspect audit/cleanup errors, and regenerate stale query snapshots. The curator cannot perform database schema migrations; the target must actually have `recommendations` after PR #179's separately planned database cutover.

The slug-based association files above support insert-only `signal_publications` and `signal_set_members` and can resolve newly inserted entities in the same selected atomic batch. The separate `tools/db-curator/relationships/` format uses **real UUID endpoints**, supports add/remove, and is primarily needed for explicit link maintenance. **Do not use slug objects inside `relationships/`**. Neither mechanism deletes a primary signal entity.

## Required source-local review record

Keep candidate decision table `candidateSlug → {NEW|DUPLICATE|ENRICH|REJECT|HOLD, canonicalSignalSlug?, evidence, selectedPublicationSlugs, proposedSetSlugs}` and source SHA in `REVIEW.md` or a typed/JSON source-local manifest **outside** the pending subtree. For each staged JSON operation record its relative path and origin candidate(s). Check exactly one operation per intended entity and link. Report counts of approved candidates, generated queue files and applied DB operations **separately**. A complete, reviewed handoff permits source-child PR integration without DB writes as long as all editorial blockers are resolved; it is not a declaration that the DB was already updated.

## Owner-approved integration merge boundary (2026-12-06)

**Cross-source duplicate detection is the integration reviewer's job**, with the integration parent and its child branches as the available corpus. Do not leave a known duplicate source candidate's `signals/insert` draft for the local DB agent to discover. Instead, physically merge source citations and test-set memberships into a canonical source file and replace the discarded candidate's JSON with appropriately keyed association proposals. See `new skills/INTEGRATION-DEDUPLICATION.json` for the eight already reconciled examples.

**PostgreSQL catalog matching is a distinct later job.** Unknown duplication against already-published records does not block integration source PR merges, and the owner authorizes completing those merges without waiting for CI. The local DB Curator agent remains responsible for identifying catalog-wide matches and selecting operations, and only separate owner authorization can approve `apply_changes`. A tracked `handoffs/` directory is never the active ignored MCP queue.
