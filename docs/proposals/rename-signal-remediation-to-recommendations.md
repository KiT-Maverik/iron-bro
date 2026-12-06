# Migration task: rename signal remediation to recommendations

Status: **Implemented on Draft PR #179; not deployed or database-migrated. Full validation still required.**

## Implementation record (2026-12-06)

- The canonical field is exactly `recommendations` (plural), as explicitly requested by the owner, across Drizzle `signals` and `signal_proposals`, safe-schema constraints, HTTP/MCP signal projections, proposal input, UI detail and current tests/fixtures. Generated Zod schemas are **build artifacts**, created from the updated tables by `npm run -w @iron-bro/db generate:safe-schemas`, not manually checked-in artifacts.
- The forward migration is `shared/db/scripts/migrateSignalRecommendations.sql`: a PostgreSQL transaction containing only `ALTER TABLE ... RENAME COLUMN` for both tables. Text contents, `NOT NULL` and row identities are preserved by the operation. No DB connection was opened to migrate deployed data.
- New typed seeds under `db-migrations/new-signals/` now use `recommendations` without changing any string values. The **historical** `db-migrations/signals/` corpus remains unchanged, intentionally: `normalizeTrustedSignalSeed` converts only its `remediation` key in the server-side importer and provenance checker *before* strict parsing. New HTTP/MCP tools do **not** accept or return the old key. Delete this temporary legacy compatibility when the old corpus is retired; never expose it through the public contract.
- Actual fixing/report outcomes, such as `fixStatus`, `fixingModel` and ordinary language about real remediation **after review**, are independent concepts and were left intact. Original signal prose and supporting publications were not rewritten.
- GitHub Actions for Draft PRs run only limited whitespace/manifest checks; full TS typecheck, frontend build, test suite and PostgreSQL integration suite have **not** been executed in this environment. The database integration test is opt-in with `IRON_BRO_TEST_DATABASE_URL` and tests the SQL against populated isolated tables. Its successful execution still needs confirmation.

## Release procedure (owner approval required)

1. Before cutover, take a verified backup; pause API/MCP write traffic, catalog imports, and all old server instances. Changing the persisted column **breaks old running server binaries**. Inspect the actual PostgreSQL schema and dependencies before using this script.
2. Run `psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateSignalRecommendations.sql` **once**, in the planned deployment window. The script fails on drift/re-execution rather than adding a second column or discarding data. Deploy new app/server code at the same cutover.
3. Verify `information_schema.columns` for both tables has exactly `recommendations` (not `remediation`) and `is_nullable = 'NO'`; compare row counts and selected stored values with the backup or pre-cutover snapshot. Exercise read/write/update, the add-signal MCP tool and public signal endpoints.
4. If rollback is necessary, stop **all** new/old writers, reverse the two renames within a single transaction, then redeploy the **old** server/client version. Do not run `db:init:fresh`, `db:push`, or an automatically generated drop/add migration on an existing database.

### Validation commands on an actual checkout

```sh
npm ci
npm run -w @iron-bro/db generate:safe-schemas
npm run code:check-types
npm run test
npm run ci:format:check
IRON_BRO_TEST_DATABASE_URL=postgresql://... npm run -w @iron-bro/db test
```

The repository's `drizzle/migrations/` contains only `.gitkeep`; using `db:generate` for a **fresh** schema is not a replacement for the explicit existing-database rename. The database migration must be tested on a disposable populated database before production approval.

### Public-client compatibility and integration

`recommendations` is intentionally a **breaking public contract change**. Old MCP clients must refresh the tool schema and adapt their payloads before reconnecting; cached/old clients emitting `remediation` are rejected by strict input contracts. Do not silently publish both fields. If uninterrupted support for old clients is required, introduce an explicitly versioned API/MCP adapter in a separate reviewed change **before** deploying this migration. Also reconcile source-skill/candidate branches #160 and #162–#177 after they are integrated; they are not silently rewritten by this PR.

---

## Why

An Iron Bro signal is a self-contained hypothesis for *investigating a potential engineering problem* in the project's context. It is not a confirmed defect or a repair-agent implementation plan. The field name `remediation` can be misread by coding agents as an imperative fix workflow, whereas `recommendations` describes possible options and tradeoffs to discuss *after* assessing the hypothesis. Rename the persisted/public field, not just its UI label.

## Scope — only an exact semantic rename

1. Rename `remediation` -> `recommendations` on **both** PostgreSQL tables `signals` and `signal_proposals` (confirmed in `shared/db/src/tables/signal.table.ts` and `shared/db/src/tables/signalProposal.table.ts`). Keep the column text, NOT NULL constraints and existing data. A real DB may already contain rows: **do not drop/re-add** or assume an empty DB merely because older documentation says so.
2. Supply an **explicit forward migration** that uses `ALTER TABLE ... RENAME COLUMN ...` for each actual table, following repository's current Drizzle/migration conventions. Consider a reverse rollback if supported; no data wipe, no ad-hoc migration execution. Confirm generated Drizzle schema/migration snapshot behavior instead of blindly editing generated artifacts. Check the actual deployment migration mechanism and coordinate with the owner; never assume a safe restart window.
3. Rename every TypeScript schema, inferred type, validation contract, serialization/deserialization boundary and JSON payload: DB row properties, `signalConstraints`, `signalProposalConstraints`, generated schema consumers, trusted `PublishedSignalSeed` import, `SignalAuthoring_Schema` / `SignalProposalAuthoring_Schema`, public signal projections, MCP signal delivery and proposal/add tools, HTTP APIs and frontend. Remove `remediation` from the *new* canonical exported API, except an explicitly justified versioned compatibility adapter if backward compatibility is required.
4. Rename field references in all affected application/service tests, fixtures, component states and sample documents, and **all currently active typed signal seeds/candidates** that must still compile. The very large `db-migrations/` authored catalog and currently parallel source PRs (#160, #162–#177) may contain many `remediation:` properties; coordinate non-destructively, and do not rewrite independent prose or copyright sources.
5. Update documentation to consistently explain `recommendations` as **contextual mitigation ideas/tradeoffs, not an executable fix plan**. Current parent branch `feat/matt-pocock-skill-candidates` has canonical `studio/skills/signal-requirements/SKILL.md`, `studio/skills/working-with-signals/SKILL.md` and `studio/skills/writing-signal/SKILL.md` that must be reconciled **when integrating**, without merging their unrelated candidate corpus into this PR.
6. Search for external consumers and old-tool clients. If changing a public API/MCP response or request cannot safely be atomic, document a temporary versioned compatibility path and removal plan; do not silently mix incompatible old/new shapes.

## Validation required

- SQL/PostgreSQL integration test: existing values in both tables are preserved after column rename; existing rows remain readable, writable and updatable under the new names; no old column persists.
- TypeScript build/typecheck across affected packages; generated schemas are regenerated with the correct tool, tests still pass.
- API and MCP tests: clients receive `recommendations`; proposal/edit flows accept `recommendations`; old `remediation` use is rejected or explicitly covered by a temporary backward-compatible adapter.
- Trusted catalog importer validates and persists new typed seeds. Ensure no accidental automatic DB import or migration on this branch.
- Global repository search for `remediation` uses documented exceptions only (historical docs, migration SQL, compatibility logic), not missed running code. Record the exact commands and results.

## Out of scope

Do not change the substantive recommendations in any signal, its title/category/identity, statistics, publications, severity logic or signal-set membership. **This PR is only a lossless field rename**. Do not alter the difference between a hypothesis and a finding.

## When told "do this PR number"

Read this file and the PR body, inspect the current repo state (branches may have moved), implement all above changes **on this existing PR head branch**, run available checks, report remaining migration/deployment blockers, and leave the PR Draft for review. Do not merge or execute a database migration without explicit owner approval.
