# Local DB Curator MCP

Local-only stdio MCP for human/agent-maintained Iron Bro catalog data.
**Not** the public Iron Bro MCP. Never import this package into the backend or frontend,
publish it to npm, deploy it, or include it in the production build.

## Setup

1. Build the existing DB package using `npm run -w @iron-bro/db app:build`.
2. On your disposable local DB, run \`psql -d iron_bro -f tools/db-curator/scripts/grants.sql\` as an administrator, then set a password interactively with \`\\password iron_bro_curator\` in psql. This setup uses a privilege-limited role; the existing signal index allocator trigger also requires access to its internal counter table.\n3. Provide the **dedicated, non-owner PostgreSQL login** in
   `DB_CURATOR_DATABASE_URL=postgresql://iron_bro_curator:...@127.0.0.1:5432/iron_bro`.
   The `DATABASE_URL` environment variable is intentionally ignored.
4. Grant that role SELECT on supported tables, INSERT on allowed catalog columns,
   UPDATE only on explicitly editable columns, and USAGE on the public schema.
   Do not grant table ownership, schema CREATE, DELETE, TRUNCATE, admin roles,
   or access to production. The tool checks these critical restrictions at runtime.
   Configure the column grants and credential rotation with your local DBA/setup scripts.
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

## Security boundaries

A loopback URL check is **not sufficient** to establish that a tunneled database
is not production. Configure local DB credentials with column-limited grants,
network isolation and no administrative/DDL permissions. An agent with unrestricted
shell access or the ability to modify this package/configuration can bypass MCP
policy. Run such agents in a sandbox where the curator's credentials and source
are not writable or readable by that agent.

Only catalog data changes belong here. Schema migrations stay in the migration
system. This package must never be consumed by production code.

## Test

`npm run -w @iron-bro/db-curator code:check-types`
`npm run -w @iron-bro/db-curator test`
