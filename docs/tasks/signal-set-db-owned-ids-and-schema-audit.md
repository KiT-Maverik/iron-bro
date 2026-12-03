# Task: Signal Set slug registry + PostgreSQL-owned IDs + audit of ALL database tables

**Technical assignment only. No implementation in this PR at handoff.** Agent: implement directly in this PR branch, keep Draft, report tests and blockers. Coordinated prerequisites: PR #86 (signal UUID, category codes, per-category index) and PR #85 (759 reviewed signal seeds). Do not convert signals or write to production DB.

## Goal

Generated identifiers must be assigned by PostgreSQL on INSERT, not invented by agents, copied into seed files, or accepted from arbitrary public API input. Introduce one canonical **Signal Set slug-to-ID registry** for deterministic editorial references BEFORE sets and signals are persisted. Perform a **complete audit of every Drizzle table definition and its write boundaries**, not only signal-related tables.

**Scope:** current 57 Signal Sets (21 books, 29 corporate, 6 standards, Uncle Bob aggregate); books, signals, proposals, review checks, statistics, any other tables and their dependent APIs, MCP tools, migrations and import code.

## 1. Single canonical mapping and deterministic resolution

1. Add an index file (suggested: db-migrations/signal-sets/index.ts) enumerating every existing Signal Set by stable slug. Export a strict derived SignalSetSlug union. The index must be exhaustive, slug-unique and type checked; automatically or test-enforced against the full actual set inventory. New sets must extend it exactly once.
2. The map is initially **unresolved**: an authoring-only marker such as null is fine. A provisional numeric value like 1/2/3/4 MUST NEVER be accepted as a persisted ID or inserted in an FK column. The map's values only become real UUIDs when the DB generates/returns them. No need to hand-edit source files with generated UUIDs after import.
3. PostgreSQL must generate Signal Set primary keys using UUID DEFAULT gen_random_uuid() (or equivalent DB-generated UUID), with a stable, unique business slug used for idempotent import lookup. Do not confuse stable slugs with database-assigned primary keys. For existing populated databases include a data-preserving migration and retry/reconciliation rules.
4. Trusted importer: locate/create each set by stable slug, read UUID from INSERT ... RETURNING id (or from existing row), create a resolved slug-to-UUID map within the import transaction; reject unresolved/unknown mappings and do not expose this map to untrusted API input. Repeated import should not duplicate entities.
5. Remove every committed manually minted UUID from all Signal Set seed modules (including unclebob-signals) and replace any dependent hard-coded ID imports with typed slug references. Books now reference sets via typed slug in editorial seed, resolved to real UUID when inserted. Keep authoring types derived from canonical Drizzle contracts without fake FK placeholders.
6. Distinguish the **Signal Set UUID** from the **Signal UUID**: both are DB-generated, but a Signal Set contains many signals and a signal may belong to ZERO, ONE or MULTIPLE Signal Sets. Keep memberships de-duplicated; importer resolves agent-provided slugs to set UUIDs and inserted signal UUIDs. The Uncle Bob aggregate should be the deduplicated union of qualifying Robert C. Martin book memberships, not a new book or manual UUID list.
7. Determine whether current signal_sets.signal_ids array remains appropriate or whether a relational join table is needed. Preserve many-to-many cardinality, referential integrity and concurrency, and justify the least disruptive choice; do not silently force a single set per signal.

### Seed authoring contract (illustrative only)

The reviewing agent emits one typed Signal_Insert-based record with its full content, category-code enum and Areas, but OMITs database-owned id/index/code. Separately, the module exports a readonly array of SignalSetSlug values; e.g. ["clean-code-1e", "company-google"], or [] when no cited source warrants membership. These stable slugs come from the single registry and may refer to multiple sets. No signal UUID or Signal Set UUID appears in the authored seed; database/importer materializes actual links later.

Membership decisions require real supporting publications and provenance. Do not infer a company set from author's employer, a standard set from vague subject similarity, or a book edition from directory naming.

## 2. Mandatory audit of EVERY DB table

The IMPLEMENTING AGENT must discover and inspect **all table definitions** under shared/db/src/tables (including new definitions after concurrent merges), their generated insert schemas, all seed/import scripts, migrations, HTTP/MCP handlers, UI/server actions and any other write path. This instruction PR does NOT perform the audit.

Produce a table-by-table audit report with each field that is or should be DB-generated/server-owned, describing:

- Table, field, type, PK/FK/unique/index constraints;
- Current default, identity, sequence, trigger or absence of generation;
- Intended owner: database-generated / trusted-server-managed / editorial stable key / legitimate user-controlled value;
- Whether an untrusted client can inject or override this field (including indirect write paths), and authorization/ownership checks;
- Security/data-integrity risk, proposed correction or justified exception;
- The SQL migration required, API DTO policy and test that proves it.

Audit at least:

- All PK identities (UUID generation where genuinely DB-owned; don't mechanically change legitimate external slugs or composite keys).
- Counters and per-category Signal index (coordinate with PR #86; no client allocation).
- Created/updated timestamps, statistics, aggregate counters and server-computed fields.
- Review statuses, moderation decisions, proposal approval references, session/account/reporter associations, user identity and consent.
- Foreign keys and cross-user authorization on arbitrary linked IDs.
- All JSON/array relationship fields, set memberships, book-to-set relationships and references to DB-generated Signal UUIDs.
- Public API / MCP creation and update DTOs: allowlist legitimate inputs; forbid external selection of server-owned/generated IDs, index, owner IDs, counters, timestamps and protected workflow states. Raw Drizzle insert types are NOT safe public input contracts.
- Database-level constraints, not just Zod. Database defaults apply only when caller omits the value; explicit user-supplied IDs may override a DEFAULT unless guarded at the write boundary or DB permissions/trigger.
- PostgreSQL migration compatibility, partial migrations, data-preserving backfill and rollback for populated tables.

**Do not make all columns automatically generated.** Determine which are legitimately user-supplied, which are trusted service inputs, and which belong to PostgreSQL; document all justified exceptions. ID naming alone is insufficient to classify a field.

## 3. Implementation & validation deliverables

- Canonical exhaustive Signal Set slug index, no authoring-seed UUID constants, trusted transaction-scoped resolver for actual UUIDs, repeatable create/get by unique slug.
- Update Drizzle tables, migrations, typed seed contracts and all relevant references (books, signals, reviews, sets, proposals) and APIs as warranted by the audit. Rebase/coordinate with PR #86 rather than duplicating or reverting its changes.
- Explicit strict input validation and authorization for every affected public write endpoint. Never allow arbitrary externally provided DB-generated values.
- Table-by-table audit report committed or added to PR with all findings, fixes or accepted exceptions, and test coverage.
- Unit tests: all 57 set keys, uniqueness, slug typing, no unresolved IDs reaching SQL, no duplicate membership, multiple memberships per signal, Uncle Bob deduplicated aggregate union, idempotent replay.
- DB integration tests: omitted IDs return PostgreSQL UUIDs, concurrent inserts, populated-DB migration, book FK resolution, signal membership with DB-generated IDs and referential consistency.
- Security/negative tests: direct API-supplied IDs/index/owner/timestamps/server state rejected or ignored correctly; authorization enforced and DB invariants held.
- Document import ordering and rollback/retry: resolve/create sets -> read generated set UUIDs -> create signals with DB-owned UUID/index -> read generated signal UUIDs -> materialize all evidenced many-to-many memberships -> insert linked books using resolved set UUIDs (or equally safe transactional ordering).
- Run typecheck, lint, tests, DB migration checks, and explain which checks ran and which are pending.

## Acceptance criteria

- [ ] No Signal Set seed commits a manual UUID; UUID generated by PostgreSQL on insert.
- [ ] Stable slug-to-generated UUID resolution is deterministic, exhaustive, idempotent and unavailable to untrusted callers.
- [ ] Signal seeds reference ZERO or MANY existing Signal Set slugs, never handwritten UUIDs.
- [ ] All DB table definitions and API/MCP write paths audited; generated-field ownership documented with exceptions.
- [ ] Server-owned fields are not client-overridable; enforce authorization at write boundaries and SQL invariants.
- [ ] All necessary FK/schema changes have data-safe migrations with representative tests.
- [ ] Uncle Bob set is correctly handled as cross-book aggregate; multiple membership is supported.
- [ ] PR #86's database-generated Signal UUID/category index behavior remains intact.
- [ ] PR #85 can use registry-derived slugs without editing shared Signal Set files or inventing IDs.
- [ ] No live DB writes and no signal content rewrite in this PR.

**Workflow:** preserve Draft status, implement on this PR's branch, provide table audit and exact validation results, request independent review. Merge this PR before starting workers in PR #85. When finished, update PR #85 instructions to follow actual merged contracts; the authoring team must never fake generated fields.
