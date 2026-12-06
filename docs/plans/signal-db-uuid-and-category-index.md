# Task: PostgreSQL-generated signal UUID and per-category index

> **Implementation task only.** This Draft PR initially adds this specification and no production code. Implement directly in this branch; run checks and leave Draft for independent review. Base branch: `develop`.
>
> **Dependency:** Complete and merge this PR **before** the 759-signal authoring/migration work in integration [PR #85](https://github.com/KiT-Maverik/iron-bro/pull/85). Do not edit signal documents, create seed records or implement the seed importer here.

## 1. Required data model

| Field      | Database type / rule                                                            | Written by                            |
| ---------- | ------------------------------------------------------------------------------- | ------------------------------------- |
| `id`       | `uuid PRIMARY KEY DEFAULT gen_random_uuid()`                                    | PostgreSQL                            |
| `category` | Non-null PostgreSQL enum using the **three-letter `SignalCategoryCode` values** | Author selects one permitted category |
| `index`    | Non-null positive integer, increasing **independently within each category**    | PostgreSQL at published-signal INSERT |
| `areas`    | Existing nonempty array of review-area enum values                              | Author; unchanged semantics           |

Do **NOT** add or persist a `code` column. The human-readable code is **derived** when returned or displayed:

```ts
const code = `${signal.category}-${String(signal.index).padStart(3, '0')}`;
```

Examples: `ARC-001`, `ARC-002`, `SEC-001`, `ARC-1000`. `index` stores `1`, **not** `001`. No maximum of 999; pad to a _minimum_ of three digits. No redundant persisted composite code.

**Database invariants:**

- `PRIMARY KEY (id)`.
- `UNIQUE (category, index)`.
- `CHECK (index > 0)`.
- `id` and `index` cannot be supplied/overridden by normal agent, MCP or HTTP create operations.
- Category codes are exactly `AIE ARC CDQ MNT CRS SEC PRF RLB TST ALY UXP OBS EFC`. Reuse the existing `SignalCategoryCode` enum in `shared/db/src/constants/signal.constraints.ts` as the **single canonical source**, rather than copying the list into parallel hand-maintained TypeScript definitions.
- `category` and `index` form a stable published address. Do not silently change these after publication: an edit would change the public code. Enforce immutability after insertion or provide a separately reviewed explicit recategorization procedure, including redirects/reference migration. Ordinary updates must not renumber a signal.

**Category scope is essential:** `ARC-001` and `SEC-001` must coexist; the second Architecture insert gets `ARC-002` even if 100 Security records were inserted in between. A global `IDENTITY` is **not sufficient**.

## 2. Atomic PostgreSQL category-specific allocation

Implement a DB-owned, concurrency-safe counter per category. Suggested minimal design: a small counter table keyed by category code, an atomic `INSERT ... ON CONFLICT (category) DO UPDATE ... RETURNING`, and a database trigger/function assigning `NEW.index` on published `signals` INSERT in the **same transaction**. An equally sound PostgreSQL implementation is acceptable if justified.

Requirements:

- Two concurrent INSERTs for the same category receive distinct numbers without application-side locks/races; different categories advance independently.
- No `MAX(index)+1` without adequate serialization, no in-memory or Next.js/MCP counters, and no manual number allocation in agent seed files.
- Initialize counter state safely during migrations from the _maximum existing index_ in each category, if existing rows exist; ensure new values cannot collide.
- Do not reuse indices after deletion (gaps are acceptable). State how transaction rollbacks affect allocation and test the chosen behavior.
- Ensure manual values cannot bypass the invariant inadvertently, and make the behavior of direct SQL inserts explicit.
- Handle index exhaustion/errors explicitly; use a suitable PostgreSQL integer type with capacity for growth. Do not encode padding in the DB.
- Include SQL migrations and Drizzle mappings that match the actual database behavior; do not rely on `drizzle-kit push` for destructive changes.

## 3. Existing code and change scope

The current schema uses `id: text('id').primaryKey()`, `SignalCategory_Enum` with **slug** values, and has no `index`. The three-letter `SignalCategoryCode` and `signalCategoryCodeByCategory` already exist.

Update as necessary:

1. `shared/db/src/tables/signal.table.ts`: UUID PK with DB default; `category` stored as category-code enum; DB-generated `index`; unique category/index, positive check.
2. `shared/db/src/constants/signal.constraints.ts` and generated Zod schemas: use the code enum as the canonical **stored** category type; maintain an explicit slug/label conversion only where needed for presentation/backwards migration. Areas and independent technology applicability facets must remain intact.
3. `shared/db/src/schemas/signalAuthoring.schema.ts` and write contracts: published record creation must omit database-owned `id`/`index`, requiring explicit human/AI source and attribution decisions as before. SQL default values and generated schemas must agree.
4. `shared/db/src/tables/signalProposal.table.ts`: proposal IDs already use UUID; **do not allocate a published index for a proposal**. Harmonize proposal category-code enum, proposal approval semantics and `approvedSignalId` FK type. A number is allocated **only** when the proposal becomes an approved published signal.
5. Migrate all signal UUID consumers, including at least `review_checks.signal_id`, `signal_statistics.signal_id`, `signal_proposals.approved_signal_id`, and `signal_sets.signal_ids` (currently a `text[]`; update to UUID-compatible membership, e.g. `uuid[]`, preserving curated semantics). Search for additional references in backend services, views, statistics, reporting, API routes, MCP, hooks, mocked fixtures, SEO and UI. Preserve the difference between `signal_sets.id` (set ID) and signal ID (UUID).
6. Update API/MCP shapes, validation, user-facing output and examples consistently. A published signal may expose a **computed** `code` field in API/UI if useful, but it must **never be stored** in PostgreSQL. Keep `id` (UUID) for joins, references, routing, report payloads and stable identity; treat display codes separately. Update category filters, pagination cursor binding, signal set membership and links as needed.
7. Review sorting: numeric category index should be compared numerically, not by lexicographically sorting padded codes or UUIDs.
8. Update focused tests, fixtures, documentation and seed authoring guidance. Public seed objects in integration PR #85 **must omit both `id` and `index`** and use category-code enum values, not older slug category values or hand-issued `ARC-001` IDs. Coordinate a follow-up change to PR #85 after this task merges; do not modify its integration branch here.

## 4. Data migration safety

Treat existing tables as potentially populated. A type change from `text` ID to UUID and slug-category to code-category is **not** automatically data-safe.

- Provide an explicit migration/rollback strategy with preflight checks of row counts, old IDs, references and category values, plus a verified old-text-ID → new-UUID mapping for any existing records.
- Migrate dependent FK columns and `signal_sets.signal_ids` atomically or in carefully staged compatible transactions. Preserve reports, statistics, memberships and proposal approvals.
- Map **all 13 category slugs** to existing category code values; reject unknown values rather than assigning a wrong fallback.
- Decide and document historical per-category index allocation deterministically when existing records are present; avoid collisions and gaps that imply falsely retained identifiers.
- Preserve API backwards compatibility where practical or explicitly document breaking changes and client migration.
- Test against a disposable PostgreSQL instance with representative populated records. **Do not run production SQL or delete production data as part of this PR.**
- Explicitly distinguish an empty DB bootstrap path from a populated DB migration path; if the latter cannot be implemented safely now, mark this PR blocked for live deployment, not silently safe.

## 5. Acceptance tests

- [ ] Two inserts without supplied IDs return distinct valid UUID primary keys.
- [ ] Same category: first two inserts are `ARC-001` and `ARC-002` (numeric index `1`, `2`).
- [ ] Different category: first Security insert is `SEC-001`, independent of Architecture count.
- [ ] Concurrent same-category inserts never duplicate `(category,index)`; exactly one allocation per successful row.
- [ ] Deletion does not recycle a previously allocated per-category index.
- [ ] Duplicate explicitly forced `(category,index)`, invalid enum category, zero/negative index, and forbidden API-submitted `id`/`index` are rejected by the appropriate layer.
- [ ] A direct SQL insert still allocates correctly; the counter is **database-owned**.
- [ ] Display code `ARC-001` uses three-digit **minimum** padding; `ARC-1000` is unchanged.
- [ ] Published category/index immutability or explicit safe recategorization is enforced and tested.
- [ ] Creation from a signal proposal assigns a fresh UUID and category index once, not on draft proposal creation.
- [ ] Review checks, statistics, proposals, signal sets and APIs preserve referential correctness with UUID keys.
- [ ] Backfill test covers existing text IDs, all existing category slugs, signal-set membership and references.
- [ ] Authoring/type generation succeeds: `Signal_Insert` and `SignalAuthoring_Schema` agree about DB-owned fields.
- [ ] Run available workspace typechecks, lint, focused tests, DB migration integration tests and relevant CI. Report exactly what ran versus what was skipped.

## 6. Deliverables and workflow

**Only the specification exists at PR creation.** The implementing agent must work directly on this branch, keep the existing PR Draft, avoid child PRs, and must not merge or mark Ready for Review. Include a reviewed migration plan, SQL/Drizzle changes, type and API updates, integration tests, and a concise PR update with file list, tests, unresolved deployment risks and final commit SHA. Fix any discovered failures directly rather than declaring the task complete on formatting alone.

The integrator will independently review and merge this schema/API PR before authorizing the 8 agents in [PR #85](https://github.com/KiT-Maverik/iron-bro/pull/85) to materialize all 759 signal records.

**Out of scope:** generating the 759 records, importing seed data, converting research notes, rebuilding book/company sets or making changes unrelated to signal identity/category/index and necessary dependents.
