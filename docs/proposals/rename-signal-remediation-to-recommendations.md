# Migration task: rename signal remediation to recommendations

Status: **Draft task, no implementation or database migration executed yet**.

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

Do not change the substantive recommendations in any signal, its title/category/identity, statistics, publications, severity logic or signal-set membership. **This PR is only a compatible, lossless field rename**. Do not alter the difference between a hypothesis and a finding.

## When told "do this PR number"

Read this file and the PR body, inspect the current repo state (branches may have moved), implement all above changes **on this existing PR head branch**, run available checks, report remaining migration/deployment blockers, and leave the PR Draft for review. Do not merge or execute a database migration without explicit owner approval.
