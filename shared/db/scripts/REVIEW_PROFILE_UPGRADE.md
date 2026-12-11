# Review Profile relational upgrade

This is a **maintenance-only schema cutover**. It is deliberately not a rolling
expand/contract migration: old backend instances query `review_profiles.config`,
whereas new instances query the typed columns. Do **not** run the SQL while any old
backend or MCP instance is serving requests or writing Review Profiles.

## Production procedure

1. Put the application into maintenance mode, stop every backend instance and
   external MCP worker that can access the database, and prevent new writes.
2. Take and verify a restorable PostgreSQL backup. Verify
   `SELECT count(*) FROM review_profiles;` returns **zero**. Otherwise abort
   and prepare a dedicated data migration instead of discarding real profiles.
3. With old instances stopped, run exactly once with `psql`:
   `psql "$DATABASE_URL" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateReviewProfileRelationalFilters.sql`.
   The SQL transaction rolls back if the table is populated or any DDL fails.
   The `\ir` statement installs the required facet guards in the same transaction.
4. Deploy backend/frontend built from the same revision. Startup now fails
   closed if the new columns, junction constraints or array guard are missing.
5. Verify startup, the profile create/edit/read flows and private/public set
   selection before disabling maintenance mode.

If migration fails, do not start the new backend or remove maintenance mode.
Restore or reconcile against the backup. The migration intentionally does not
support a second successful application or silent legacy-data backfilling.

## Verification

- Fresh installations run `installReviewProfileGuards.sql` after Drizzle
  `db:push` and before DB readiness checks.
- `scripts/ci/test-review-profile-upgrade.sh` creates an isolated disposable
  PostgreSQL database, simulates the old profile layout, proves that a populated
  table is refused atomically, applies the empty-table migration, validates
  array/FK invariants, and checks account deletion.
- The complete Review Postgres integration suite must also pass on the same
  commit before merging. Never run CI regression scripts on production data.

The immutable `review_sessions.selection_snapshot` JSONB and previously
frozen `review_session_signals` are **not** modified by this migration.
