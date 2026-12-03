# Fresh PostgreSQL signal identity bootstrap

PR #86 defines the **new database contract**. The database is empty: there is
no text-ID migration, category-slug conversion, legacy client protocol, redirect,
or historical data backfill. Old signal documents will be adapted to this
contract separately in PR #85; they are not inputs to the schema design.

## Canonical schema

| Field | Contract |
| --- | --- |
| `signals.id` | `uuid PRIMARY KEY DEFAULT gen_random_uuid()` |
| `signals.category` | `signal_primary_category` enum; one of the 13 three-letter `SignalCategoryCode` values |
| `signals.index` | Positive integer, unique per category, assigned by the database trigger |
| `signals.areas` | Required independent review-area array |
| `signal_proposals.id` | Independent proposal UUID, **no published index** |
| `review_checks.signal_id`, `signal_statistics.signal_id`, `signal_proposals.approved_signal_id` | UUID references to published signals |
| `signal_sets.signal_ids` | `uuid[]` membership; `signal_sets.id` and `books.signal_set_id` remain text |

There is **no stored `code` column**. The public address is computed as
`category + '-' + String(index).padStart(3, '0')`: `ARC-001`,
`SEC-001`, `ARC-1000`. URLs, reports, relationships, and persistence
use the UUID. No API or MCP create operation accepts a caller-supplied UUID or
index for a published signal.

The counter table `signal_category_counters` and
`signals_allocate_index` trigger allocate numbers with an atomic PostgreSQL
`INSERT ... ON CONFLICT ... DO UPDATE ... RETURNING` in the same transaction
as the published INSERT. Separate categories advance independently. Concurrent
same-category inserts serialize on the counter row. An aborted insert rolls
back its counter increment, a deletion does not recycle numbers, the address
`(category, index)` is immutable, and exceeding a 32-bit integer raises an
error. A proposal gets its number only when approved and published by an
INSERT to `signals`.

## Bootstrap (new / empty database only)

1. Generate the Drizzle schema migration from the current `shared/db`
   source (`npm run -w @iron-bro/db db:generate`) and review the generated
   SQL. Apply it to the **empty** PostgreSQL database.
2. **Before** inserting any signals, install the allocator and immutability
   triggers:

   ```sh
   psql "$DATABASE_URL" -v ON_ERROR_STOP=1 \
     -f shared/db/scripts/installSignalIndexAllocation.sql
   ```

3. The backend runs a **blocking startup preflight** in `backend/server/lib/postgres.ts`:
   it verifies the counter relation and both enabled trigger registrations.
   Without them, the backend refuses to start, rather than serving a broken
   API or attempting application-side index allocation.
4. Confirm that `signal_category_counters` exists and that
   `signals_allocate_index_before_insert` and
   `signals_immutable_address_before_update` are installed.
5. Verify two `ARC` inserts receive indices 1 and 2, while the first
   `SEC` insert receives 1. Do this on a disposable database.

The SQL bootstrap **refuses nonempty `signals` or counter tables** to
prevent accidental reinitialization. It is not a data-migration script.
Running it before creating the Drizzle tables will fail.

## Tests

```sh
npm ci
npm run -w @iron-bro/db code:check-types
npm run -w @iron-bro/db test
npm run code:check-types
npm run code:lint
```

The database integration tests are opt-in. They **generate the actual Drizzle
baseline** using the same `db:generate` command, apply it to isolated temporary
schemas (including remapping Drizzle's explicit `public` qualifications),
install the allocator, and exercise real constraints, references, proposals,
rollbacks and concurrent insertions. Run them only against a disposable PostgreSQL instance:

```sh
IRON_BRO_TEST_DATABASE_URL=postgresql://... npm run -w @iron-bro/db test
```

**Deployment gate:** apply the reviewed Drizzle baseline and SQL bootstrap as a
single planned initialization before starting HTTP/MCP services. The startup
preflight will reject a partial initialization; it does not install triggers
automatically. No production migration is performed by this PR. No historical records or
old authoring files need conversion in PR #86. PR #85 should produce
`SignalAuthoring_Schema`-compatible authoring records with a category code
and **without** `id`, `index` or derived `code`.
