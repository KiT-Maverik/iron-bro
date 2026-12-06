# Local DB Curator MCP

Local-only stdio MCP for human/agent-maintained Iron Bro catalog data.
**Not** the public Iron Bro MCP. Never import this package into the backend or frontend,
publish it to npm, deploy it, or include it in the production build.

## Setup

1. Build the existing DB package using `npm run -w @iron-bro/db app:build`.
2. On a disposable local DB, run `psql -d iron_bro -f tools/db-curator/scripts/grants.sql` as an administrator. Then set the new role's password interactively using `\\password iron_bro_curator` inside psql. The script hardens the existing signal index allocator with a fixed search path and SECURITY DEFINER, so the curator role does not need direct counter-table write access.
3. Supply a **dedicated, non-owner PostgreSQL login** as `DB_CURATOR_DATABASE_URL=postgresql://iron_bro_curator:...@127.0.0.1:5432/iron_bro`. The ordinary `DATABASE_URL` environment variable is deliberately ignored.
4. Keep the role limited to SELECT on catalog tables, column-specific INSERT/UPDATE, schema USAGE, and no table ownership, schema CREATE, DELETE, TRUNCATE, or admin role. The server checks these restrictions at runtime.
5. Start with `npm run -w @iron-bro/db-curator start`.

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
- `publications`: insert and partial update.
- `books`: insert and partial update, with `signalSetSlug` instead of a UUID.
- `signal_set_members`: insert only, fields `setSlug` and `signalSlug`.
- `signal_publications`: insert only, fields `signalSlug` and `publicationSlug`.

For entities with a slug, the insertion file name must equal the slug. For updates,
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

Order: signals/sets/publications → books → association tables. PostgreSQL creates
UUIDs; the executor captures them through `RETURNING` and holds them in an in-memory
map for dependent inserts. All operations share one PostgreSQL transaction. A
failure rolls back the entire batch, and leaves files untouched.

After commit, a local audit JSON is recorded and matching pending files are deleted.
If audit or cleanup fails after a successful commit, `applied: true` is returned
with `cleanupErrors`; resolve these manually, never blindly replay the operation.
The server implements JSON-RPC MCP via newline-delimited stdio messages without
network listeners, arbitrary SQL tools, or destructive operations.

## Relationship changes (one JSON file = one mutation)

Create one strictly validated JSON object per file in `tools/db-curator/relationships/`.
No arbitrary SQL or executable TypeScript is accepted.

The **exact** relationship contract is:

```typescript
type RelationshipChange = {
    from: { table: 'signals'; entityId: string };
    to: { table: 'signal_sets' | 'publications'; entityId: string };
    operation: 'add' | 'delete' | 'remove';
};
```

Every `entityId` must be a real PostgreSQL UUID (not a slug).
The server checks that both UUIDs exist in the specified entity tables.
The junction table is **inferred from `from.table` and `to.table`**:

- `signals` -> `signal_sets`: `signal_set_members`.
- `signals` -> `publications`: `signal_publications`.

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

## Local catalog indexes (agent discovery and deduplication)

Use **one** read-only MCP tool, `generate_indexes`, with a table selector.
Index generation exports **compact files for agent inspection**, not PostgreSQL
`CREATE INDEX` statements, and never writes to catalog tables.

```json
{ "tables": "all" }
```

Or generate only selected entity indexes:

```json
{ "tables": ["signals", "publications"] }
```

Each entity table has its own checked-in JSON configuration in
`tools/db-curator/index-configs/<table>.json`. For example,
`index-configs/signals.json`:

```json
{
    "table": "signals",
    "fields": ["slug", "name", "category", "index", "areas", "summary"],
    "orderBy": "name",
    "order": "asc",
    "maxRows": null,
    "maxTextChars": 220,
    "maxArrayItems": 12
}
```

Rules:

- **`id` is always included** as the first field, and cannot be removed or
  redundantly specified in `fields`.
- `fields` and `orderBy` must be columns explicitly allowlisted for that
  individual table. Unknown fields, duplicates, other tables, and SQL expressions
  are rejected by Zod plus registry validation.
- `order` is `asc` or `desc`; UUID `id` is a deterministic tie-breaker.
- `maxRows: null` exports **all rows**. Positive numbers cap the export;
  the manifest always records the full number of database rows.
- `maxTextChars` truncates each string value; `maxArrayItems` limits the
  number of array entries. Full source data stays in PostgreSQL.
- Only catalog entities with their own UUID are supported at first:
  `signals`, `signal_sets`, `publications`, `books`.
  Association tables do not have their own ID, so they are excluded from
  `generate_indexes`; they remain addressable via their pair of foreign keys.
- Private reporter data, account data, statistics, and feedback are excluded
  from the export registry.

Output is placed in `tools/db-curator/generated/`, ignored by Git:

```text
generated/
  signals.jsonl
  signals.manifest.json
  signal_sets.jsonl
  signal_sets.manifest.json
  publications.jsonl
  publications.manifest.json
  books.jsonl
  books.manifest.json
```

Each `.jsonl` line is one compact entity with its UUID; it is not a single
giant JSON array. The manifest records the exact exported fields, row count,
truncation flag, sort mode, checksum and generation time.

The MCP tool returns only filenames, row counts and metadata, **not all entity
records in the conversation**. For deduplication, have the agent inspect a
relevant index first, narrow candidates, then fetch full records selectively
through an appropriate read-only path.

Database access is snapshot-consistent (`REPEATABLE READ READ ONLY`) and
the exporter pages through rows, so even large catalogues are not loaded into
memory or MCP output all at once. It uses the same local-only curator connection
and permissions as other tools. Regenerate indexes after DB changes; the
exporter does not automatically track mutations.

## Security boundaries

A loopback URL check is **not sufficient** to establish that a tunneled database
is not production. Configure local DB credentials with column-limited grants, including DELETE limited to the two junction tables,
network isolation, limited DELETE on junction tables only, and no administrative/DDL permissions. An agent with unrestricted
shell access or the ability to modify this package/configuration can bypass MCP
policy. Run such agents in a sandbox where the curator's credentials and source
are not writable or readable by that agent.

Only catalog data changes belong here. Schema migrations stay in the migration
system. This package must never be consumed by production code.

## Test

`npm run -w @iron-bro/db-curator code:check-types`
`npm run -w @iron-bro/db-curator test`
