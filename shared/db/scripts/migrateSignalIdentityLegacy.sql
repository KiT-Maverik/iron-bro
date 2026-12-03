-- One-time, populated PostgreSQL migration from text signal IDs and slug categories.
-- DO NOT run on production until preflight/backup, rehearsal and lock window are approved.
-- Run ONLY against the old Drizzle schema, NOT a new schema. No application writes during migration.
-- This transaction is all-or-nothing; failures leave the old schema untouched.
BEGIN;
SET LOCAL lock_timeout = '15s';
SET LOCAL statement_timeout = '15min';
LOCK TABLE signals, signal_proposals, review_checks, signal_statistics, signal_sets IN ACCESS EXCLUSIVE MODE;

DO $$
DECLARE id_type text; category_type text;
BEGIN
    SELECT data_type INTO id_type FROM information_schema.columns
    WHERE table_schema = current_schema() AND table_name = 'signals' AND column_name = 'id';
    IF id_type IS DISTINCT FROM 'text' THEN
        RAISE EXCEPTION 'Expected legacy signals.id text, found %. Fresh database? Use installSignalIndexAllocation.sql.', id_type;
    END IF;
    SELECT udt_name INTO category_type FROM information_schema.columns
    WHERE table_schema = current_schema() AND table_name = 'signals' AND column_name = 'category';
    IF category_type IS DISTINCT FROM 'signal_primary_category' THEN
        RAISE EXCEPTION 'Unexpected legacy category type: %', category_type;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns
               WHERE table_schema = current_schema() AND table_name = 'signals' AND column_name = 'index') THEN
        RAISE EXCEPTION 'signals.index already exists; refuse to allocate historical identifiers twice';
    END IF;
    IF EXISTS (
        SELECT 1 FROM signals WHERE category::text NOT IN
        ('ai-engineering','architecture','code-quality','maintainability','correctness','security','performance',
         'reliability','test-quality','accessibility','user-experience','observability','engineering-efficiency')
    ) OR EXISTS (
        SELECT 1 FROM signal_proposals WHERE category::text NOT IN
        ('ai-engineering','architecture','code-quality','maintainability','correctness','security','performance',
         'reliability','test-quality','accessibility','user-experience','observability','engineering-efficiency')
    ) THEN
        RAISE EXCEPTION 'Unknown legacy category: explicit editorial mapping required';
    END IF;
    IF EXISTS (
        SELECT 1 FROM signal_sets st CROSS JOIN LATERAL unnest(st.signal_ids) m(id)
        LEFT JOIN signals s ON s.id = m.id WHERE s.id IS NULL
    ) THEN
        RAISE EXCEPTION 'Unresolved signal set membership; reconcile before migration';
    END IF;
    IF EXISTS (SELECT 1 FROM review_checks c LEFT JOIN signals s ON s.id = c.signal_id WHERE s.id IS NULL)
        OR EXISTS (SELECT 1 FROM signal_statistics st LEFT JOIN signals s ON s.id = st.signal_id WHERE s.id IS NULL)
        OR EXISTS (SELECT 1 FROM signal_proposals p LEFT JOIN signals s ON s.id = p.approved_signal_id
                   WHERE p.approved_signal_id IS NOT NULL AND s.id IS NULL) THEN
        RAISE EXCEPTION 'Orphan signal reference; reconcile before migration';
    END IF;
END $$;

-- Retain a permanent audit and redirect mapping. Valid historical UUIDs remain unchanged.
CREATE TABLE signal_identity_migration_map (
    old_id text PRIMARY KEY,
    new_id uuid NOT NULL UNIQUE,
    migrated_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO signal_identity_migration_map (old_id, new_id)
SELECT id,
    CASE WHEN id ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
        THEN id::uuid ELSE gen_random_uuid() END
FROM signals ORDER BY id;

-- Materialized source count is rebuildable, unlike reports and memberships.
DROP MATERIALIZED VIEW IF EXISTS signal_source_counts;

-- Drop only the known referencing FKs; reject unexpected dependencies instead of CASCADE.
DO $$
DECLARE dependency record;
BEGIN
    FOR dependency IN
        SELECT conname, conrelid::regclass::text AS table_name, conrelid
        FROM pg_constraint WHERE contype = 'f' AND confrelid = 'signals'::regclass
    LOOP
        IF dependency.table_name NOT IN ('review_checks','signal_statistics','signal_proposals') THEN
            RAISE EXCEPTION 'Unknown FK to signals: %. Migration must be expanded.', dependency.table_name;
        END IF;
        EXECUTE format('ALTER TABLE %s DROP CONSTRAINT %I', dependency.conrelid::regclass, dependency.conname);
    END LOOP;
END $$;

-- Stage all UUID values BEFORE dropping any legacy column.
ALTER TABLE signals ADD COLUMN id_new uuid;
UPDATE signals s SET id_new = m.new_id FROM signal_identity_migration_map m WHERE s.id = m.old_id;
ALTER TABLE signals ALTER COLUMN id_new SET NOT NULL;

ALTER TABLE review_checks ADD COLUMN signal_id_new uuid;
UPDATE review_checks c SET signal_id_new = m.new_id FROM signal_identity_migration_map m WHERE c.signal_id = m.old_id;
ALTER TABLE review_checks ALTER COLUMN signal_id_new SET NOT NULL;

ALTER TABLE signal_statistics ADD COLUMN signal_id_new uuid;
UPDATE signal_statistics st SET signal_id_new = m.new_id FROM signal_identity_migration_map m WHERE st.signal_id = m.old_id;
ALTER TABLE signal_statistics ALTER COLUMN signal_id_new SET NOT NULL;

ALTER TABLE signal_proposals ADD COLUMN approved_signal_id_new uuid;
UPDATE signal_proposals p SET approved_signal_id_new = m.new_id
FROM signal_identity_migration_map m WHERE p.approved_signal_id = m.old_id;

ALTER TABLE signal_sets ADD COLUMN signal_ids_new uuid[] NOT NULL DEFAULT ARRAY[]::uuid[];
UPDATE signal_sets st SET signal_ids_new = COALESCE(
    (SELECT array_agg(m.new_id ORDER BY a.ordinality)
     FROM unnest(st.signal_ids) WITH ORDINALITY AS a(old_id, ordinality)
     JOIN signal_identity_migration_map m ON m.old_id = a.old_id),
    ARRAY[]::uuid[]
);

DO $
BEGIN
    IF EXISTS (SELECT 1 FROM signal_sets WHERE cardinality(signal_ids) <> cardinality(signal_ids_new)) THEN
        RAISE EXCEPTION 'Signal set membership length changed during UUID mapping; rollback';
    END IF;
END $;

-- The table checks/indexes on renamed columns are rebuilt explicitly.
ALTER TABLE signal_proposals DROP CONSTRAINT IF EXISTS signal_proposals_review_consistent;
ALTER TABLE signal_statistics DROP CONSTRAINT IF EXISTS signal_statistics_pk;
ALTER TABLE signals DROP CONSTRAINT IF EXISTS signals_pkey;

ALTER TABLE review_checks DROP COLUMN signal_id;
ALTER TABLE review_checks RENAME COLUMN signal_id_new TO signal_id;
ALTER TABLE signal_statistics DROP COLUMN signal_id;
ALTER TABLE signal_statistics RENAME COLUMN signal_id_new TO signal_id;
ALTER TABLE signal_proposals DROP COLUMN approved_signal_id;
ALTER TABLE signal_proposals RENAME COLUMN approved_signal_id_new TO approved_signal_id;
ALTER TABLE signal_sets DROP COLUMN signal_ids;
ALTER TABLE signal_sets RENAME COLUMN signal_ids_new TO signal_ids;
ALTER TABLE signals DROP COLUMN id;
ALTER TABLE signals RENAME COLUMN id_new TO id;
ALTER TABLE signals ADD CONSTRAINT signals_pkey PRIMARY KEY (id);

ALTER TABLE review_checks ADD CONSTRAINT review_checks_signal_id_signals_id_fk
    FOREIGN KEY (signal_id) REFERENCES signals(id) ON DELETE RESTRICT;
ALTER TABLE signal_statistics ADD CONSTRAINT signal_statistics_signal_id_signals_id_fk
    FOREIGN KEY (signal_id) REFERENCES signals(id) ON DELETE CASCADE;
ALTER TABLE signal_proposals ADD CONSTRAINT signal_proposals_approved_signal_id_signals_id_fk
    FOREIGN KEY (approved_signal_id) REFERENCES signals(id) ON DELETE RESTRICT;
CREATE UNIQUE INDEX review_checks_session_signal_uq ON review_checks (review_session_id, signal_id);
CREATE INDEX review_checks_signal_id_idx ON review_checks (signal_id);
ALTER TABLE signal_statistics ADD CONSTRAINT signal_statistics_pk
    PRIMARY KEY (signal_id, parameter, value);
ALTER TABLE signal_proposals ADD CONSTRAINT signal_proposals_review_consistent CHECK (
    (status = 'pending' AND reviewed_at IS NULL AND approved_signal_id IS NULL)
    OR (status = 'approved' AND reviewed_at IS NOT NULL AND approved_signal_id IS NOT NULL)
    OR (status = 'rejected' AND reviewed_at IS NOT NULL AND approved_signal_id IS NULL)
);
ALTER TABLE signal_sets ALTER COLUMN signal_ids SET DEFAULT ARRAY[]::uuid[];

-- 13/13 slug mappings; unknown values were rejected during preflight.
CREATE TYPE signal_primary_category_code_new AS ENUM
('AIE','ARC','CDQ','MNT','CRS','SEC','PRF','RLB','TST','ALY','UXP','OBS','EFC');
ALTER TABLE signals ALTER COLUMN category TYPE signal_primary_category_code_new
USING (CASE category::text
    WHEN 'ai-engineering' THEN 'AIE' WHEN 'architecture' THEN 'ARC'
    WHEN 'code-quality' THEN 'CDQ' WHEN 'maintainability' THEN 'MNT'
    WHEN 'correctness' THEN 'CRS' WHEN 'security' THEN 'SEC'
    WHEN 'performance' THEN 'PRF' WHEN 'reliability' THEN 'RLB'
    WHEN 'test-quality' THEN 'TST' WHEN 'accessibility' THEN 'ALY'
    WHEN 'user-experience' THEN 'UXP' WHEN 'observability' THEN 'OBS'
    WHEN 'engineering-efficiency' THEN 'EFC' END)::signal_primary_category_code_new;
ALTER TABLE signal_proposals ALTER COLUMN category TYPE signal_primary_category_code_new
USING (CASE category::text
    WHEN 'ai-engineering' THEN 'AIE' WHEN 'architecture' THEN 'ARC'
    WHEN 'code-quality' THEN 'CDQ' WHEN 'maintainability' THEN 'MNT'
    WHEN 'correctness' THEN 'CRS' WHEN 'security' THEN 'SEC'
    WHEN 'performance' THEN 'PRF' WHEN 'reliability' THEN 'RLB'
    WHEN 'test-quality' THEN 'TST' WHEN 'accessibility' THEN 'ALY'
    WHEN 'user-experience' THEN 'UXP' WHEN 'observability' THEN 'OBS'
    WHEN 'engineering-efficiency' THEN 'EFC' END)::signal_primary_category_code_new;
ALTER TYPE signal_primary_category RENAME TO signal_primary_category_legacy;
ALTER TYPE signal_primary_category_code_new RENAME TO signal_primary_category;
DROP TYPE signal_primary_category_legacy;

-- Deterministic historical allocation (creation time then old public ID) starts at 1 in EACH category.
-- This assigns brand-new addresses; no unsupported claim that a former ID was ARC-001.
ALTER TABLE signals ADD COLUMN "index" integer;
WITH ranked AS (
    SELECT s.id, row_number() OVER (PARTITION BY s.category ORDER BY s.created_at, m.old_id)::integer AS n
    FROM signals s JOIN signal_identity_migration_map m ON m.new_id = s.id
)
UPDATE signals s SET "index" = ranked.n FROM ranked WHERE s.id = ranked.id;
ALTER TABLE signals ALTER COLUMN "index" SET NOT NULL;
ALTER TABLE signals ALTER COLUMN "index" SET DEFAULT NULL;
ALTER TABLE signals ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE signals ADD CONSTRAINT signals_index_positive CHECK ("index" > 0);
CREATE UNIQUE INDEX signals_category_index_uq ON signals (category, "index");

-- Counter and trigger installation is kept inside this migration transaction.
CREATE TABLE signal_category_counters (
    category signal_primary_category PRIMARY KEY,
    last_index bigint NOT NULL CHECK (last_index >= 0)
);
INSERT INTO signal_category_counters (category, last_index)
SELECT category, max("index")::bigint FROM signals GROUP BY category;

CREATE FUNCTION signals_allocate_index() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE next_value bigint;
BEGIN
    IF NEW."index" IS NOT NULL THEN
        RAISE EXCEPTION 'Signal index is database-owned and must not be supplied'
            USING ERRCODE = '23514';
    END IF;
    INSERT INTO signal_category_counters (category, last_index) VALUES (NEW.category, 1)
    ON CONFLICT (category) DO UPDATE
        SET last_index = signal_category_counters.last_index + 1
    RETURNING last_index INTO next_value;
    IF next_value > 2147483647 THEN
        RAISE EXCEPTION 'Signal index exhausted for category %', NEW.category USING ERRCODE = '22003';
    END IF;
    NEW."index" := next_value::integer;
    RETURN NEW;
END;
$$;
CREATE FUNCTION signals_prevent_address_change() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    IF NEW.category IS DISTINCT FROM OLD.category
        OR NEW."index" IS DISTINCT FROM OLD."index" THEN
        RAISE EXCEPTION 'Published signal category and index are immutable' USING ERRCODE = '23514';
    END IF;
    RETURN NEW;
END;
$$;
CREATE TRIGGER signals_allocate_index_before_insert
BEFORE INSERT ON signals FOR EACH ROW EXECUTE FUNCTION signals_allocate_index();
CREATE TRIGGER signals_immutable_address_before_update
BEFORE UPDATE ON signals FOR EACH ROW EXECUTE FUNCTION signals_prevent_address_change();

CREATE MATERIALIZED VIEW signal_source_counts AS
    SELECT source, count(id)::integer AS signals_count FROM signals GROUP BY source;

-- ID and membership audits must match the preflight row counts and mapping.
DO $$
BEGIN
    IF (SELECT count(*) FROM signals) <> (SELECT count(*) FROM signal_identity_migration_map)
        OR EXISTS (SELECT 1 FROM review_checks c LEFT JOIN signals s ON s.id=c.signal_id WHERE s.id IS NULL)
        OR EXISTS (SELECT 1 FROM signal_statistics st LEFT JOIN signals s ON s.id=st.signal_id WHERE s.id IS NULL)
        OR EXISTS (SELECT 1 FROM signal_proposals p LEFT JOIN signals s ON s.id=p.approved_signal_id
                   WHERE p.approved_signal_id IS NOT NULL AND s.id IS NULL)
        OR EXISTS (SELECT 1 FROM signal_sets st CROSS JOIN LATERAL unnest(st.signal_ids) AS membership(signal_id)
                   LEFT JOIN signals s ON s.id=membership.signal_id WHERE s.id IS NULL) THEN
        RAISE EXCEPTION 'Post-migration invariant failed; transaction rolled back';
    END IF;
END $$;
COMMIT;
