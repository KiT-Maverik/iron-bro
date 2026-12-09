-- Apply to populated databases BEFORE deploying revision-aware application code:
--   psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateSignalRevisions.sql
-- Existing checks intentionally remain NULL: historical issued text cannot be inferred.
-- Fresh schema: run this after db:push and the other bootstrap installers.
-- Idempotent DDL/backfill, transactional; no revision-number resets.
BEGIN;

CREATE TABLE IF NOT EXISTS signal_revisions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    signal_id uuid NOT NULL REFERENCES signals(id) ON DELETE CASCADE,
    revision_number integer NOT NULL,
    content jsonb NOT NULL,
    published_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT signal_revisions_number_positive CHECK (revision_number > 0),
    CONSTRAINT signal_revisions_content_object CHECK (jsonb_typeof(content) = 'object')
);
CREATE UNIQUE INDEX IF NOT EXISTS signal_revisions_signal_number_uq ON signal_revisions(signal_id, revision_number);
CREATE UNIQUE INDEX IF NOT EXISTS signal_revisions_id_signal_uq ON signal_revisions(id, signal_id);
CREATE INDEX IF NOT EXISTS signal_revisions_signal_published_idx ON signal_revisions(signal_id, published_at);

ALTER TABLE signals ADD COLUMN IF NOT EXISTS published_revision_id uuid;
ALTER TABLE review_checks ADD COLUMN IF NOT EXISTS signal_revision_id uuid;
CREATE INDEX IF NOT EXISTS review_checks_signal_revision_idx ON review_checks(signal_revision_id);

DO $constraints$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'signals_published_revision_fk'
        AND conrelid = 'signals'::regclass) THEN
        ALTER TABLE signals ADD CONSTRAINT signals_published_revision_fk
            FOREIGN KEY (published_revision_id, id) REFERENCES signal_revisions(id, signal_id)
            ON DELETE RESTRICT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'review_checks_revision_signal_fk'
        AND conrelid = 'review_checks'::regclass) THEN
        ALTER TABLE review_checks ADD CONSTRAINT review_checks_revision_signal_fk
            FOREIGN KEY (signal_revision_id, signal_id) REFERENCES signal_revisions(id, signal_id)
            ON DELETE RESTRICT;
    END IF;
END;
$constraints$;

-- This explicit allowlist is the versioned evaluation payload. Its content is
-- canonical camelCase MCP shape plus public description. No reporter PII,
-- pseudonymous account linkage, derived score, or operational timestamps.
CREATE OR REPLACE FUNCTION ironbro_signal_revision_content(p_signal_id uuid)
-- VOLATILE is intentional: AFTER WRITE triggers must observe rows already
-- modified by the calling SQL statement, not the statement-start snapshot.
RETURNS jsonb LANGUAGE sql VOLATILE AS $content$
    SELECT jsonb_build_object(
        'id', s.id,
        'index', s."index",
        'code', s.category::text || '-' || lpad(s."index"::text, greatest(length(s."index"::text), 3), '0'),
        'name', s.name,
        'summary', s.summary,
        'source', s.source,
        'category', s.category,
        'areas', s.areas,
        'architectureStyles', s.architecture_styles,
        'languages', s.languages,
        'frameworks', s.frameworks,
        'runtimes', s.runtimes,
        'ecosystems', s.ecosystems,
        'tools', s.tools,
        'agentEnvironments', s.agent_environments,
        'description', s.description,
        'problem', s.problem,
        'consequences', s.consequences,
        'detection', s.detection,
        'recommendations', s.recommendations,
        'exceptions', s.exceptions,
        'reporter', NULL,
        'reporterPersona', NULL,
        'supportingPublications', COALESCE((
            SELECT jsonb_agg(
                jsonb_build_object('id', src.id, 'type', src.type, 'title', src.title, 'url', src.url)
                ORDER BY src.title, src.id
            )
            FROM signal_sources ss JOIN sources src ON src.id = ss.source_id
            WHERE ss.signal_id = s.id
        ), '[]'::jsonb)
    )
    FROM signals s WHERE s.id = p_signal_id;
$content$;

-- Row lock serializes competing editors and issue-time FOR SHARE reads.
-- Compare the actual published JSON, not updated_at or mutable scores.
-- Restricted curators can edit sources and allowed signal columns, but may
-- not write the DB-owned pointer or revision rows. This narrowly-scoped
-- publisher runs as its migration owner, with a fixed trusted search_path.
-- Its inputs are only signal UUIDs, and its snapshot comes from DB rows.
CREATE OR REPLACE FUNCTION ironbro_publish_signal_revision(p_signal_id uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, public
AS $publish$
DECLARE
    old_id uuid;
    old_number integer;
    old_content jsonb;
    next_content jsonb;
    next_id uuid;
BEGIN
    SELECT published_revision_id INTO old_id
      FROM signals WHERE id = p_signal_id FOR UPDATE;
    IF NOT FOUND THEN RETURN NULL; END IF;
    SELECT revision_number, content INTO old_number, old_content
      FROM signal_revisions WHERE id = old_id;
    next_content := ironbro_signal_revision_content(p_signal_id);
    IF next_content IS NULL THEN
        RAISE EXCEPTION 'Cannot publish missing signal %', p_signal_id USING ERRCODE = '23503';
    END IF;
    IF old_content = next_content THEN RETURN old_id; END IF;
    INSERT INTO signal_revisions(signal_id, revision_number, content)
    VALUES (p_signal_id, coalesce(old_number, 0) + 1, next_content)
    RETURNING id INTO next_id;
    UPDATE signals SET published_revision_id = next_id WHERE id = p_signal_id;
    RETURN next_id;
END;
$publish$;

CREATE OR REPLACE FUNCTION ironbro_revisions_immutable()
RETURNS trigger LANGUAGE plpgsql AS $immutable$
BEGIN
    -- A catalog signal with no checks can be fully removed; the FK cascades
    -- its revisions only AFTER its parent row has been removed. Issued checks
    -- still RESTRICT parent deletion. Standalone revision deletes are denied.
    IF TG_OP = 'DELETE' AND NOT EXISTS (
        SELECT 1 FROM signals WHERE id = OLD.signal_id
    ) THEN
        RETURN OLD;
    END IF;
    RAISE EXCEPTION 'Published signal revisions are immutable' USING ERRCODE = '23514';
END;
$immutable$;

DROP TRIGGER IF EXISTS signal_revisions_immutable_before_write ON signal_revisions;
CREATE TRIGGER signal_revisions_immutable_before_write
BEFORE UPDATE OR DELETE ON signal_revisions FOR EACH ROW
EXECUTE FUNCTION ironbro_revisions_immutable();

CREATE OR REPLACE FUNCTION ironbro_publish_signal_write()
RETURNS trigger LANGUAGE plpgsql AS $trigger$
BEGIN
    PERFORM ironbro_publish_signal_revision(NEW.id);
    RETURN NULL;
END;
$trigger$;

DROP TRIGGER IF EXISTS signals_publish_revision_after_write ON signals;
CREATE TRIGGER signals_publish_revision_after_write
AFTER INSERT OR UPDATE OF
    name, summary, source, areas, architecture_styles, languages, frameworks,
    runtimes, ecosystems, tools, agent_environments, description,
    problem, consequences, detection, recommendations, exceptions
ON signals FOR EACH ROW EXECUTE FUNCTION ironbro_publish_signal_write();

CREATE OR REPLACE FUNCTION ironbro_publish_signal_source_write()
RETURNS trigger LANGUAGE plpgsql AS $trigger$
DECLARE signal_row record;
BEGIN
    -- Explicit cases avoid touching unassigned NEW/OLD records in other events.
    -- Two IDs can change on an UPDATE; lock in deterministic UUID order.
    IF TG_OP = 'DELETE' THEN
        PERFORM ironbro_publish_signal_revision(OLD.signal_id);
    ELSIF TG_OP = 'INSERT' THEN
        PERFORM ironbro_publish_signal_revision(NEW.signal_id);
    ELSE
        FOR signal_row IN
            SELECT DISTINCT id FROM unnest(ARRAY[OLD.signal_id, NEW.signal_id]) AS ids(id)
            ORDER BY id
        LOOP
            PERFORM ironbro_publish_signal_revision(signal_row.id);
        END LOOP;
    END IF;
    RETURN NULL;
END;
$trigger$;

DROP TRIGGER IF EXISTS signal_sources_publish_revision_after_write ON signal_sources;
CREATE TRIGGER signal_sources_publish_revision_after_write
AFTER INSERT OR DELETE OR UPDATE OF signal_id, source_id ON signal_sources
FOR EACH ROW EXECUTE FUNCTION ironbro_publish_signal_source_write();

CREATE OR REPLACE FUNCTION ironbro_publish_source_write()
RETURNS trigger LANGUAGE plpgsql AS $trigger$
DECLARE linked record;
BEGIN
    FOR linked IN
        SELECT signal_id FROM signal_sources
        WHERE source_id = NEW.id ORDER BY signal_id
    LOOP
        PERFORM ironbro_publish_signal_revision(linked.signal_id);
    END LOOP;
    RETURN NULL;
END;
$trigger$;

DROP TRIGGER IF EXISTS sources_publish_revision_after_write ON sources;
CREATE TRIGGER sources_publish_revision_after_write
AFTER UPDATE OF type, title, url ON sources FOR EACH ROW
EXECUTE FUNCTION ironbro_publish_source_write();

-- Initial baseline of all currently published signals; revisions begin at 1.
-- An older check receives NO revision: its exact historical text is unknowable.
DO $backfill$
DECLARE entry record;
BEGIN
    FOR entry IN SELECT id FROM signals ORDER BY id LOOP
        PERFORM ironbro_publish_signal_revision(entry.id);
    END LOOP;
    IF EXISTS (SELECT 1 FROM signals WHERE published_revision_id IS NULL) THEN
        RAISE EXCEPTION 'Signal revision backfill incomplete';
    END IF;
END;
$backfill$;

-- A non-materialized query surface; NULL revision is an explicit legacy/unknown bucket.
CREATE OR REPLACE VIEW signal_revision_check_counts AS
SELECT signal_id, signal_revision_id,
       count(*)::integer AS issued,
       count(*) FILTER (WHERE check_status = 'served')::integer AS pending,
       count(*) FILTER (WHERE check_status = 'checked')::integer AS checked,
       count(*) FILTER (WHERE check_status = 'skipped')::integer AS skipped,
       count(*) FILTER (WHERE check_status = 'withheld')::integer AS withheld,
       count(*) FILTER (WHERE finding = 'not-found')::integer AS not_found,
       count(*) FILTER (WHERE finding = 'suspected')::integer AS suspected,
       count(*) FILTER (WHERE finding = 'not-applicable')::integer AS not_applicable
FROM review_checks
GROUP BY signal_id, signal_revision_id;

COMMIT;
