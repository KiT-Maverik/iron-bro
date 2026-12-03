-- Apply to existing Iron Bro installations after backing up the database.
-- For fresh databases use the canonical Drizzle schema / db:push workflow.
CREATE TABLE IF NOT EXISTS signal_sets (
    id text PRIMARY KEY,
    name text NOT NULL,
    signal_ids text[] NOT NULL DEFAULT ARRAY[]::text[],
    CONSTRAINT signal_sets_id_nonempty CHECK (length(btrim(id)) > 0),
    CONSTRAINT signal_sets_name_nonempty CHECK (length(btrim(name)) > 0)
);
-- IDs in signal_ids are catalog references, not foreign keys.
-- Check membership against signals(id) when curating rows.

-- One row per set. Every successful signals request with setId counts once,
-- including every cursor/page request. No review/session deduplication.
CREATE TABLE IF NOT EXISTS signal_set_statistics (
    set_id text PRIMARY KEY REFERENCES signal_sets(id) ON DELETE CASCADE,
    delivery_count bigint NOT NULL DEFAULT 0,
    CONSTRAINT signal_set_statistics_nonnegative_count CHECK (delivery_count >= 0)
);
