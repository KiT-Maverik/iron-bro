# Retire imported catalog snapshots and obsolete planning documents

> Implementation task for this draft PR. Remove this temporary task file before marking the PR ready, so the cleanup does not add more permanent documentation.

## Objective

Reduce repository size and AI-agent context pollution. Once records have been imported and verified in PostgreSQL, do not keep redundant full copies of the same signal, signal set, book, or publication solely for a completed, one-off import. Keep live code, schemas, focused tests, operational instructions and **not-yet-imported** editorial drafts.

## Repository audit (develop, 2026-12-06)

- `signals/`: 772 files (~3.1 MiB); legacy Markdown catalog and supplementary notes.
- `db-migrations/`: 2,017 files (~4.1 MiB); contains code as well as copied signal seeds, companion `.notes.md` files, publication candidates, books and signal-set registries.
- `docs/`: 49 files (~1.3 MiB); includes historical analyses and `docs/signal-migration/` frozen assignment/consolidation manifests.
- `To-Dos/`: 30 files, largely an old conversation-derived roadmap.
- `PROJECT-NOTES.md`, `signals/README.md`, `To-Dos/README.md`, and the root README still describe a provisional catalog or a product without a website/API despite the current implementation.

**Important:** `db-migrations/loadReviewedCatalog.ts` currently loads 759 frozen Markdown + TS signal pairs, cross-checks attribution with companion notes, and appends 21 newer seeds; `verifyMigration.cli.ts`, `seedCatalog.cli.ts`, `importAllReviewed.db.test.mjs` and `package.json` still depend on this catalog. Blind deletion will break `npm run db:seed`, `catalog:check-types` and tests. This PR must address those dependencies.

## Required changes

1. **Produce an inventory before deleting.** Identify all authored data duplicated in PostgreSQL: legacy `signals/**`, `db-migrations/signals/**` and `.notes.md`, `db-migrations/new-signals/**`, publication candidates and canonical registries, book and signal-set seeds, `docs/signal-migration/**`, historical research files, and superseded planning docs. Classify each as (a) imported and redundant, (b) operationally necessary, (c) still pending import/editorial review, or (d) useful current documentation. Do not classify by directory name alone.
2. **Prove persistence before removal.** Use the actual intended PostgreSQL environment or a verified export/manifest to reconcile imported slugs/identities and meaningful fields/relationships: signal sets and memberships, books, publications and support links, reporter/creator attribution, and signal contents. Compare expected vs stored records and document any gaps. **If database access/export is unavailable, do not assert that imports are complete and do not delete unverified canonical data.** In particular, do not assume all files in `new-signals/` and publication candidate folders have been imported.
3. **Delete only proven redundant assets.** Remove imported one-off catalog snapshots, per-signal Markdown and adjacent provenance notes, frozen agent assignment JSON, importer-only inventories, superseded book-review working notes and outdated planning/roadmap documents once no longer needed. Preserve any still-pending source files and useful active architecture/operations/CI docs. Never touch production DB rows or modify them as a side effect of this cleanup.
4. **Refactor dependent entry points.** Remove/replace migration-only loading, verification, creator-ID export and import tests tied to removed file trees. Update `package.json`, TypeScript includes and CI as needed. Decide whether `db:seed` is retired (and remove the misleading command) or replaced with an explicit, safe, documented reproducible bootstrap. Do **not** silently break fresh local/test/prod DB initialization or start importing catalog data automatically at app startup.
5. **Preserve testing and correctness.** Keep schema and migrations, persistence logic, business/API validation, tests for current service behavior, and small synthetic fixtures. Replace giant frozen-catalog integration tests with narrow deterministic fixtures plus optional live-DB reconciliation, not a test that presupposes 759 or 780 repo files. Keep provenance and contributor links in DB, not as implicit Markdown markers. No production query should read historical seed files.
6. **Repair links and agent instructions.** Update root README and relevant active documentation to describe the current system, remove dead links, and remove stale statements such as 'there is no website/API/DB'. Ensure agent onboarding/search instructions prefer bounded, targeted code/context over recursively reading an imported catalog. Do not add an equivalent gigantic generated catalog dump, index or `llms.txt` containing full entries.
7. **Protect future authoring.** Define a small, temporary source-of-workflow area for signals/publications still being prepared, with clear import and cleanup lifecycle. For duplicate checks use the supported live DB/API discovery path (e.g. slugs + summaries, then detail for selected candidates) rather than scanning all historical files. Do not remove the ability to review new signals before publication.
8. **Keep history intact.** Removing tracked files from current branches suffices; do not rewrite or force-push Git history, and do not ship a PostgreSQL dump with private data.

## Verification / acceptance criteria

- An inventory and reconciliation outcome attached to the PR (short table: source, expected vs persisted, disposition; no private data).
- No unverified or not-yet-imported content removed; all required DB entities, relationships, attribution and textual content remain available after cleanup.
- `npm run code:check-types`, applicable lint/format checks, workspace tests and relevant DB/API integration tests pass. Obsolete catalog-count checks are removed or replaced intentionally.
- Local database bootstrap/restore process remains explicitly documented and testable; no destructive DB command, no implicit seed-on-start.
- Search for stale references to deleted paths and frozen counts, fix them.
- Before/after file count and size (optionally token count) recorded to demonstrate reduced agent-visible corpus.
- No dependency on unreconciled work in concurrent PRs (especially integration PR #132); rebase and recheck if it changes the data flow.

**Do not merge this draft until actual deletions/refactors and verification are complete.**
