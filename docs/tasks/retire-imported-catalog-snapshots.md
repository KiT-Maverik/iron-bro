# Audit and retire the legacy Markdown signal catalog

> Temporary implementation task for PR #158. Do not delete unrelated project documentation or the operational DB package.

## Goal and exact scope

Reduce agent context noise from the **legacy `signals/` Markdown catalog**, while preserving every signal and source relationship in PostgreSQL. Only delete proven redundant content after live DB reconciliation. Current draft is a task specification only; implementation must be explicitly reviewed before merge.

### In scope
- Assess legacy `signals/` (772 tracked files at the time of review; ~3.1 MiB) for removal, including signal-specific READMEs and `KNOWLEDGE-CONTRACT.md` **only after** any still-applicable authoring guidance has a safe, compact authoritative home.
- Verify real PostgreSQL state against the signal records actually expected from the repository and reconcile signal fields, identities/slugs, required provenance, publication links, set memberships, and contributor attribution.
- Eliminate code and test **dependencies on `signals/`** only when the replacement remains correct and functional. In particular, `db-migrations/loadReviewedCatalog.ts` currently reads 759 legacy Markdown sources from `docs/signal-migration/agent-*.json` and checks contributor annotations in `.notes.md`. `verifyMigration.cli.ts` and `seedCatalog.cli.ts` depend on this workflow.
- Document a safe, supported pathway to bootstrap a fresh database independently of the removed legacy Markdown, or preserve/import the necessary seeds elsewhere until an alternative has been verified.
- Review and adjust only directly affected references/config/test logic and keep CI passing.

### Explicitly out of scope
- **Do not delete or clean up `To-Dos/`, `docs/`, `PROJECT-NOTES.md` or unrelated documentation.** Their accuracy/completion needs a separate dedicated review and PR.
- **Do not delete `shared/db/` or any operational DB schema, migrations, SQL, tables, services or tests.** `shared/db` is the actual `@iron-bro/db` workspace package.
- **Do not delete anything in `db-migrations/` under this PR.** It is a separate top-level catalog migration/seed directory, not the `shared/db` workspace package. Record which portions are currently needed, redundant, or potentially imported; postpone deletion to a distinct decision after DB verification.
- **No changes to PostgreSQL records or existing production data.** No reset, truncate, seed, destructive migration, or implicit import. No Git-history rewrite.

## Why this is not a bulk deletion

- `db-migrations/loadReviewedCatalog.ts` loads 759 frozen legacy source paths, imports corresponding `db-migrations/signals/**/*.ts` modules, reads `.notes.md`, and appends the 21 `new-signals` seeds.
- `npm run db:seed` currently invokes `verifyMigration.cli.ts --strict` followed by `seedCatalog.cli.ts`. Both rely on source files and frozen migration metadata.
- There is no authenticated database connection or verified production DB inventory available from the GitHub repository alone. Files being present in seed source does **not** prove they were successfully imported.
- The current repo advertises 780 typed signal seeds (759 frozen + 21 new), but do not treat that count as confirmation of the live database.

## Acceptance checks

1. **Live DB verification required before any deletion.** Read-only reconciliation against the real target DB (or trusted independently generated export) reporting total counts, set differences by slug, field equivalence, referential integrity, source citations, creator attribution, and anomalies. Label environment (local/staging/prod); do not infer production from local.
2. Create a list of legacy Markdown files that are fully redundant and a list of any material information missing from the DB. If any source lacks verified complete persistence, retain it and flag the blocker.
3. Refactor the importer/verification/test references to `signals/` in a controlled manner without changing historical content or DB values. A documented and tested fresh-DB bootstrap must remain available, using the retained `db-migrations/` seeds or another safe approved approach.
4. Only after (1)–(3), remove eligible `signals/` files. If DB verification cannot be performed, **leave all files intact, mark blocked, and provide a report**.
5. Run relevant typechecks, lint/format, and tests; verify `db:seed` or its agreed replacement works correctly on a disposable database, never the production database.
6. Show before/after file counts and repository size reductions. Do not add a full catalog dump, preserve remaining authoring capability, and do not silently alter attribution.
7. No `To-Dos/` or unrelated `docs/` file modifications or deletions. The present task file is the sole documentation addition for the PR until execution requires targeted updates.

## Follow-up outside PR #158

After signal cleanup and DB reconciliation, decide in a **separate PR** whether any individual `db-migrations/` source snapshots are removable. Audit historical project docs and `To-Dos/` separately, item by item, against implemented code and unresolved work.
