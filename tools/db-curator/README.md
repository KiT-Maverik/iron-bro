# Local DB Curator MCP

Locally executed stdio MCP for human/agent-maintained Iron Bro catalog data.
**Not** the public Iron Bro MCP. Never import this package into the backend or frontend,
publish it to npm, deploy the MCP itself, or include it in the production build.

## Setup

1. Build the existing DB package using `npm run -w @iron-bro/db app:build`.
2. On a disposable local DB, run `psql -d iron_bro -f tools/db-curator/scripts/grants.sql` as an administrator. Then set the new role's password interactively using `\\password iron_bro_curator` inside psql. The script hardens the existing signal index allocator with a fixed search path and SECURITY DEFINER, so the curator role does not need direct counter-table write access.
3. Supply a **dedicated, non-owner PostgreSQL login** as `DB_CURATOR_DATABASE_URL=postgresql://iron_bro_curator:...@127.0.0.1:5432/iron_bro`. The ordinary `DATABASE_URL` environment variable is deliberately ignored.
4. Keep the role limited to SELECT on catalog tables, column-specific INSERT/UPDATE, schema USAGE, and no table ownership, schema CREATE, DELETE, TRUNCATE, or admin role. The server checks these restrictions at runtime.
5. Start with `npm run -w @iron-bro/db-curator start`.

### Explicit nonlocal / production database opt-in

Default behavior is **fail-closed**: the curator refuses non-loopback hosts,
database names indicating production/staging, and `NODE_ENV=production`.
Even if you explicitly allow an external database, the MCP remains a **locally
executed stdio tool**, never a deployed public service.

For an intentional production database operation only, set:

```sh
DB_CURATOR_ALLOW_NONLOCAL_DATABASE=1
DB_CURATOR_DATABASE_URL="postgresql://iron_bro_curator:...@db.example.org:5432/iron_bro_prod?sslmode=verify-full"
```

The flag bypasses the locality/database-name guard **only**; dedicated
restricted PostgreSQL credentials and all tool-level permission checks still
apply. Unexpected connection URL parameters (including `host`, `port`,
`database`, or `user` overrides) are always rejected, even with the flag.
The only allowed URL query parameter is `sslmode=require` or
`sslmode=verify-full`. Prefer verified TLS on a remotely hosted database.

The SQL grant scripts similarly default to refusing production or non-loopback
servers. On a **consciously selected** database, the SQL administrator can
opt in separately with:

```sh
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -v DB_CURATOR_ALLOW_NONLOCAL_DATABASE=1 -f tools/db-curator/scripts/grants.sql
```

The access-admin server uses the same opt-in flag for a nonlocal target but
still needs its independent `DB_CURATOR_ENABLE_ACCESS_ADMIN=1` switch,
`DB_CURATOR_ACCESS_ADMIN_URL`, and separately provisioned SQL role.

**Schema prerequisite:** after PR #179, the canonical signal column is
`recommendations` (renamed from `remediation`). Before using the curator
against any existing database, apply and verify the separately reviewed
`shared/db/scripts/migrateSignalRecommendations.sql` migration using the
project's deployment procedure. The curator **never** runs schema migrations.
Back up production data and coordinate application cutover before any migration.

Example agent config (stdio command and environment):

```json
{
    "mcpServers": {
        "iron-bro-db-curator": {
            "command": "npm",
            "args": ["run", "-w", "@iron-bro/db-curator", "start"],
            "env": {
                "DB_CURATOR_DATABASE_URL": "postgresql://iron_bro_curator:PASSWORD@127.0.0.1:5432/iron_bro"
            }
        }
    }
}
```

Prefer a local environment or secret manager over saving passwords in repo files.

## Queue layout

Place **JSON** in `tools/db-curator/pending/<table>/<insert|update>/<key>.json`.
Only these tables are writable:

- `signals`: insert and partial update (name is `name`, **not** title).
- `signal_sets`: insert and partial update.
- `sources`: insert `{type,title,url,affiliations?}` and partial update by source UUID (filename); optional checkpoint `lastReviewedCommitSha` for repositories.
- `signal_sets`: optionally specify `sourceRef` in the form `book|https://...` to reference an existing or same-batch canonical source. The assignment is applied after source insertion.
- `signal_set_members`: insert only, fields `setSlug` and `signalSlug`.
- `signal_sources`: insert only, fields `signalSlug` and typed `sourceRef` (e.g. `article|https://example.org/post`).

For entities with a slug, the insertion file name must equal the slug. Sources inserts have arbitrary safe filenames; Source updates use the UUID as the filename. For other updates,
the file name is the current slug; signal updates can also use `CDQ-220.json` (category/index).
The public signal code is computed, not a database column.

Example:

```text
pending/
  signals/update/CDQ-220.json
  signal_sets/insert/new-set.json
  signal_set_members/insert/add-one.json
```

`signals/update/CDQ-220.json`:

```json
{ "name": "A more descriptive signal name" }
```

`signal_sets/insert/new-set.json`:

```json
{ "slug": "new-set", "name": "New Set" }
```

`signal_set_members/insert/add-one.json`:

```json
{ "setSlug": "new-set", "signalSlug": "existing-signal" }
```

## MCP tools

- `list_pending_changes({ "tables": "all" })` — queue inventory (no DB connection).
- `preview_changes({ "tables": ["signals", "signal_sets"] })` — **read-only**
  validation, conflict check, foreign key checks, update diff, execution order, SHA-256 plan ID.
- `apply_changes({ "tables": ["signals", "signal_sets"], "planId": "<preview planId>" })`
  — apply exactly the previewed plan atomically; abort if files or target records have changed.

`tables` is required, and `"all"` must be explicit. Referenced records can exist
in PostgreSQL or be newly inserted in the selected batch. An unselected pending
insertion is **not** automatically added; an unresolved reference fails safely.

Order: signals/sets → sources → deferred set-to-source assignments → association tables. PostgreSQL creates
UUIDs; the executor captures them through `RETURNING` and holds them in an in-memory
map for dependent inserts. All operations share one PostgreSQL transaction. A
failure rolls back the entire batch, and leaves files untouched.

After commit, a local audit JSON is recorded and matching pending files are deleted.
If audit or cleanup fails after a successful commit, `applied: true` is returned
with `cleanupErrors`; resolve these manually, never blindly replay the operation.
The server implements JSON-RPC MCP via newline-delimited stdio messages without
network listeners, arbitrary SQL tools, or destructive operations.

## Read one complete entity by UUID

`get_entity` retrieves the **current** catalog entity from PostgreSQL, unlike
`query_entities`, which reads a frozen JSONL snapshot:

```json
{ "table": "signals", "entityId": "00000000-0000-4000-8000-000000000001" }
```

Allowed tables: `signals`, `signal_sets`, `sources`.
The response contains the entity with all **allowlisted** content and public
metadata fields (including category, detection, consequences, recommendations and
timestamps where present), without text truncation. Private reporter account
linkage, credentials, review content, and other user information are excluded.
A single entity larger than 2 MiB is rejected instead of overflowing the MCP
response. Missing or malformed UUIDs fail closed.

## Relationship changes (one JSON file = one mutation)

Create one strictly validated JSON object per file in `tools/db-curator/relationships/`.
No arbitrary SQL or executable TypeScript is accepted.

The **exact** relationship contract is:

```typescript
type RelationshipChange = {
    from: { table: 'signals'; entityId: string };
    to: { table: 'signal_sets' | 'sources'; entityId: string };
    operation: 'add' | 'delete' | 'remove';
};
```

Every `entityId` must be a real PostgreSQL UUID (not a slug).
The server checks that both UUIDs exist in the specified entity tables.
The junction table is **inferred from `from.table` and `to.table`**:

- `signals` -> `signal_sets`: `signal_set_members`.
- `signals` -> `sources`: `signal_sources`.

Other table pairs and extra fields are rejected by Zod. Each file performs
exactly one operation. `delete` and `remove` are aliases that **unlink a pair**
from its junction table; neither operation deletes a signal, set, or publication.
Replacing a relation is not part of this version of the three-value enum.

Add a relation in `relationships/001-add.json`:

```json
{
    "from": { "table": "signals", "entityId": "00000000-0000-4000-8000-000000000001" },
    "to": { "table": "signal_sets", "entityId": "00000000-0000-4000-8000-000000000002" },
    "operation": "add"
}
```

Unlink in `relationships/002-remove.json`:

```json
{
    "from": { "table": "signals", "entityId": "00000000-0000-4000-8000-000000000001" },
    "to": { "table": "signal_sets", "entityId": "00000000-0000-4000-8000-000000000002" },
    "operation": "remove"
}
```

Relationship MCP tools:

- `list_relationship_changes({})` — inventory of queued files.
- `preview_relationship_changes({})` — read-only verification of entities,
  current link state and potential duplicates, returning an approval `planId`.
- `apply_relationship_changes({ "planId": "<preview planId>" })` — atomically
  apply the exact previewed set of changes within a PostgreSQL `SERIALIZABLE`
  transaction, using parameterized SQL against only the two junction tables.

If a selected relation already exists, `add` is rejected. `delete` and `remove`
require an existing relation. The entire transaction rolls back if any file
fails validation, if the plan changed, or if a database query fails.
After commit, a dedicated audit file is written and matching pending files
are removed. Cleanup failures are reported separately and must be resolved
without blindly replaying the operation.

The PostgreSQL curator role is granted `DELETE` **only** on those two junction
tables. Primary entity rows are not deletable by this tool.

## Query Entities (catalog discovery and exhaustive audits)

One read-only MCP tool `query_entities` supports two operations: snapshot
generation and **cursor-based pagination** of entity records. Unlike the previous export-only tool, it can return bounded row data directly to the agent.

Use `mode: "generate"` to create a deterministic snapshot of the selected
named profiles, for example:

```json
{ "mode": "generate", "indexes": ["signals__full"] }
```

Use `mode: "page"` to read a small number of entities without loading the
entire catalog into the model context:

```json
{ "mode": "page", "index": "signals__full", "limit": 10 }
```

Each page returns `entities`, `count`, `offset`, `totalRows` and
`nextCursor` (null on the final page). Resume from another chat with:

```json
{
    "mode": "page",
    "index": "signals__full",
    "limit": 10,
    "cursor": "<nextCursor returned by the previous page>"
}
```

The optional `fields` array restricts the columns returned from an existing
snapshot; `id` is always returned and cannot be suppressed. For example,
`"fields": ["name", "problem", "recommendations"]`. Use the SAME `fields`
selection on subsequent pages. Each call is limited to 1–50 records and 512 KiB
of JSON payload; reduce `limit` or `fields` if the response is too large.

The cursor stores the snapshot checksum, profile, field selection and position.
It is portable across chats and is validated before returning a page. If the
underlying JSONL is changed or regenerated with different data, the old cursor
is **rejected instead of silently skipping or duplicating records**. Keep the
generated snapshot unchanged while an exhaustive audit is in progress.

The checked-in `signals__full` profile contains **all allowlisted editorial
signal fields without text or array truncation**, including problem,
consequences, detection, recommendations and exceptions. Private reporter and
account data remain excluded. This enables full catalog reviews in manageable
batches. `signals__compact` and `signals__deduplication` remain available for
lighter tasks.

Snapshot generation supports **any number of named
indexes per table**. An index is a compact local JSONL export for agent
discovery, not a PostgreSQL `CREATE INDEX` statement. No catalog rows are
returned in the MCP response.

Use `table__profile` names. Every profile is a separate checked-in JSON
configuration in `tools/db-curator/index-configs/`:

```text
index-configs/
  signals__compact.json
  signals__deduplication.json
  signals__detailed.json
  signals__full.json
  signal_sets__compact.json
  sources__compact.json
  sources__compact.json
```

Generate all configured profiles in a single call:

```json
{ "mode": "generate", "indexes": "all" }
```

Or generate only selected profiles; other generated files remain untouched:

```json
{ "mode": "generate", "indexes": ["signals__compact", "signals__deduplication", "sources__compact"] }
```

Example `index-configs/signals__compact.json`:

```json
{
    "table": "signals",
    "name": "compact",
    "fields": ["slug", "name", "category", "index", "areas", "summary"],
    "orderBy": "name",
    "order": "asc",
    "maxRows": null,
    "maxTextChars": 160,
    "maxArrayItems": 12
}
```

The `table` and `name` fields must match the filename **exactly**. The name
must use lowercase letters, digits or hyphens; the table must be in the
catalog allowlist. Profile filenames are not generated from optional
parameters such as `size` or `columns`; names express the intended use.

Rules:

- **`id` is always included** as the first field and cannot be disabled or
  redundantly listed in `fields`.
- `fields` and `orderBy` must match the specific table's allowlisted columns.
  Unknown columns, duplicate fields and SQL expressions fail validation.
- `order` is `asc` or `desc`; UUID `id` is the deterministic tie-breaker.
- `maxRows: null` exports **all records**. A positive number limits the export;
  the manifest records the total DB row count and whether it was truncated.
- `maxTextChars` truncates each string field, while `maxArrayItems` limits array
  values. Both may be `null` for no truncation, as in `signals__full`.
  These limits do not modify the database.
- For corpus deduplication, prefer `maxRows: null` so the agent does not miss
  possible duplicates; use compact fields or split the resulting file
  into smaller reading batches instead.
- Supported catalog tables: `signals`, `signal_sets`, `sources`.
  Association tables have compound keys, not an entity UUID, and are excluded.
- Private reporter, account, feedback and analytics data are never exported.

Each profile writes its own pair of files in the Git-ignored
`tools/db-curator/generated/` directory:

```text
generated/
  signals__compact.jsonl
  signals__compact.manifest.json
  signals__deduplication.jsonl
  signals__deduplication.manifest.json
  signals__detailed.jsonl
  signals__detailed.manifest.json
  signals__full.jsonl
  signals__full.manifest.json
  sources__compact.jsonl
  sources__compact.manifest.json
  ...
```

Each JSONL line is one compact entity containing its UUID. The manifest
contains the profile name, field selection, row count, sort mode, checksum
and generation timestamp. Only filenames and metadata are returned through
MCP. Generated profiles do not overwrite one another. Regenerating the same
profile replaces only its own output files; stale files from old profile
names are not automatically deleted.

The exporter uses a read-only `REPEATABLE READ` transaction and pages through
the catalog without loading all records into MCP context. It reuses the
existing local-only PostgreSQL connection. Regenerate after DB mutations;
the files are snapshots, not live indexes.

## Opt-in contribution access administrator (separate MCP server)

**Do not configure this server for the ordinary catalog-editing agent.** It
can change access for any existing user; only run it as an explicit, supervised
local administrative session. It has no access to catalog mutation tools.

On a disposable local PostgreSQL DB, run
`psql -d iron_bro -f tools/db-curator/scripts/access-admin-grants.sql` as
an administrator, and set the new role's password interactively using
`\\password iron_bro_access_admin` in `psql`.
This is a **separate** PostgreSQL login from `iron_bro_curator`, with only
column-level access to the `users` lock marker and the
`contribution_restrictions` table. No migration is needed if the
contribution restriction table already exists.

To start this **independent** stdio MCP, opt in explicitly:

```sh
DB_CURATOR_ENABLE_ACCESS_ADMIN=1 \\
DB_CURATOR_ACCESS_ADMIN_URL="postgresql://iron_bro_access_admin:PASSWORD@127.0.0.1:5432/iron_bro" \\
npm run -w @iron-bro/db-curator start:access-admin
```

It exposes only `set_contribution_access`:

```json
{
    "userId": "00000000-0000-4000-8000-000000000001",
    "mode": "the-high-ground"
}
```

Or use `"mode": "ainakin-slopwalker"`. High Ground removes the user's
current restriction row; Ainakin Slopwalker sets a restriction expiring
**24 hours from the operation**, not a permanent role change. It uses the
same `users`-row write lock as the backend's contribution authorization
policy, so concurrent admission/restriction writes serialize. A later
accepted withheld report can apply a new restriction again.

The admin MCP refuses to start without the opt-in variable and refuses
production environments, non-loopback database URLs, wrong role names,
role ownership, schema creation, arbitrary user identity changes and
catalog-write permissions. Do not give its DB credential to general agents.
`DB_CURATOR_DATABASE_URL` is not used by this server.

## Security boundaries

A loopback URL check is **not sufficient** to establish that a tunneled database
is not production. Configure dedicated least-privilege DB credentials with column-limited grants, including DELETE limited to the two junction tables,
network isolation, limited DELETE on junction tables only, and no administrative/DDL permissions. An agent with unrestricted
shell access or the ability to modify this package/configuration can bypass MCP
policy. Run such agents in a sandbox where the curator's credentials and source
are not writable or readable by that agent.

Only catalog data changes belong here. Schema migrations stay in the migration
system. This MCP package must never be consumed by production application code,
even when the operator intentionally targets a remote production database.

## Test

`npm run -w @iron-bro/db-curator code:check-types`
`npm run -w @iron-bro/db-curator test`

## Disposable PostgreSQL integration test

The CI PostgreSQL job initializes the Drizzle schema and triggers, provisions
both minimal roles using SQL grant scripts, and calls
`npm run -w @iron-bro/db-curator test:postgres` with
`DB_CURATOR_E2E=1`. The E2E test exercises real inserts and DB-generated
UUIDs, trigger-allocated signal code, staged relationships, update, stale-plan
rejection, transactional rollback, audit/file cleanup, junction add/remove,
private-column SELECT denial, catalog DELETE denial and separate access-admin
rights / 24-hour restrictions. It never targets any non-disposable database.

To run it locally, configure a dedicated disposable PostgreSQL instance with
the exact same role grants and explicit opt-in; this integration test should
**not** be run against production.
