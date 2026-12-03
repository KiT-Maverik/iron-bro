-- Mandatory read-only preflight BEFORE Drizzle schema push.
-- Any user-defined relation, enum, or function means the target is not empty.
-- Uses current_schema() so disposable integration-test schemas work too.
DO $fresh$
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_catalog.pg_class c
        WHERE c.relnamespace = current_schema()::regnamespace
          AND c.relkind IN ('r', 'p', 'v', 'm', 'f', 'S', 'c')
    ) OR EXISTS (
        SELECT 1 FROM pg_catalog.pg_type t
        WHERE t.typnamespace = current_schema()::regnamespace
          AND t.typtype IN ('e', 'd', 'c')
          AND NOT EXISTS (
              SELECT 1 FROM pg_catalog.pg_class c
              WHERE c.oid = t.typrelid
          )
    ) OR EXISTS (
        SELECT 1 FROM pg_catalog.pg_proc p
        WHERE p.pronamespace = current_schema()::regnamespace
    ) THEN
        RAISE EXCEPTION 'Fresh Drizzle bootstrap requires an empty database schema; refusing schema push';
    END IF;
END;
$fresh$;
