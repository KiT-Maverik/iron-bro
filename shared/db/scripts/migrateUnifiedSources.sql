-- One-time migration for the populated UUID-based Iron Bro catalog.
-- Requires a verified backup and a maintenance window; never run automatically.
-- Preserve publication UUIDs and citation links. Reject ambiguous book merges.
BEGIN;

DO $$
BEGIN
    IF to_regclass('publications') IS NULL OR to_regclass('books') IS NULL THEN
        RAISE EXCEPTION 'Expected legacy publications and books; migration must run only once';
    END IF;
    IF EXISTS (
        SELECT 1 FROM books b JOIN publications p ON p.type = 'book' AND p.url = b.url
        WHERE p.title IS DISTINCT FROM b.title
    ) THEN
        RAISE EXCEPTION 'Book URL/title conflicts require editorial reconciliation before migration';
    END IF;
    IF EXISTS (
        SELECT 1 FROM books b JOIN publications p ON p.id = b.id
        WHERE p.type <> 'book' OR p.url IS DISTINCT FROM b.url OR p.title IS DISTINCT FROM b.title
    ) THEN
        RAISE EXCEPTION 'Book UUID conflict with another publication; reconcile before migration';
    END IF;
END $$;

ALTER TYPE publication_type RENAME TO source_type;
ALTER TYPE source_type ADD VALUE IF NOT EXISTS 'repository';
ALTER TABLE publications RENAME TO sources;
ALTER TABLE sources
    DROP COLUMN slug,
    DROP COLUMN year,
    DROP COLUMN publisher,
    DROP COLUMN authors,
    DROP COLUMN created_at,
    ADD COLUMN affiliations uuid[] NOT NULL DEFAULT ARRAY[]::uuid[],
    ADD COLUMN last_reviewed_commit_sha text;
ALTER TABLE sources RENAME CONSTRAINT publications_title_valid TO sources_title_valid;
ALTER TABLE sources RENAME CONSTRAINT publications_url_valid TO sources_url_valid;
ALTER INDEX publications_type_url_uq RENAME TO sources_type_url_uq;
ALTER TABLE sources ADD CONSTRAINT sources_review_sha_valid CHECK (
    last_reviewed_commit_sha IS NULL OR (
        type = 'repository' AND
        last_reviewed_commit_sha ~ '^([0-9a-f]{40}|[0-9a-f]{64})$'
    )
);

ALTER TABLE signal_publications RENAME TO signal_sources;
ALTER TABLE signal_sources RENAME COLUMN publication_id TO source_id;
ALTER TABLE signal_sources RENAME CONSTRAINT signal_publications_pk TO signal_sources_pk;
ALTER INDEX signal_publications_publication_idx RENAME TO signal_sources_source_idx;

ALTER TABLE signal_proposal_publications RENAME TO signal_proposal_sources;
ALTER TABLE signal_proposal_sources RENAME COLUMN publication_id TO source_id;
ALTER TABLE signal_proposal_sources RENAME CONSTRAINT signal_proposal_publications_pk TO signal_proposal_sources_pk;
ALTER INDEX signal_proposal_publications_publication_idx RENAME TO signal_proposal_sources_source_idx;

ALTER TABLE signal_sets
    ADD COLUMN source_id uuid REFERENCES sources(id) ON DELETE RESTRICT;
CREATE INDEX signal_sets_source_idx ON signal_sets(source_id);

-- Prefer an existing book source with the same URL. New sources reuse the original book UUID.
INSERT INTO sources (id, type, title, url)
SELECT b.id, 'book'::source_type, b.title, b.url
FROM books b
WHERE NOT EXISTS (SELECT 1 FROM sources s WHERE s.type = 'book' AND s.url = b.url)
ON CONFLICT (id) DO NOTHING;

UPDATE signal_sets ss SET source_id = s.id
FROM books b JOIN sources s ON s.type = 'book' AND s.url = b.url
WHERE b.signal_set_id = ss.id;

DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM books b JOIN signal_sets ss ON ss.id = b.signal_set_id
        WHERE ss.source_id IS NULL
    ) THEN
        RAISE EXCEPTION 'One or more book set references were not migrated';
    END IF;
END $$;

DROP TABLE books;

-- UUID[] lacks foreign-key enforcement: validate on write and prevent dangling set IDs.
CREATE FUNCTION validate_source_affiliations() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF array_position(NEW.affiliations, NULL) IS NOT NULL THEN
        RAISE EXCEPTION 'Affiliation UUIDs cannot be null';
    END IF;
    IF cardinality(NEW.affiliations) <> (
        SELECT count(DISTINCT item) FROM unnest(NEW.affiliations) AS item
    ) THEN
        RAISE EXCEPTION 'Affiliations must not contain duplicates';
    END IF;
    IF EXISTS (
        SELECT 1 FROM unnest(NEW.affiliations) AS item(id)
        LEFT JOIN signal_sets ss ON ss.id = item.id
        WHERE ss.id IS NULL
    ) THEN
        RAISE EXCEPTION 'Affiliations must reference existing signal sets';
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER sources_validate_affiliations_before_write
BEFORE INSERT OR UPDATE OF affiliations ON sources
FOR EACH ROW EXECUTE FUNCTION validate_source_affiliations();

CREATE FUNCTION restrict_affiliated_signal_set_delete() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF EXISTS (SELECT 1 FROM sources WHERE OLD.id = ANY(affiliations)) THEN
        RAISE EXCEPTION 'Remove source affiliations before deleting this signal set';
    END IF;
    RETURN OLD;
END $$;
CREATE TRIGGER signal_sets_restrict_affiliated_delete
BEFORE DELETE ON signal_sets FOR EACH ROW
EXECUTE FUNCTION restrict_affiliated_signal_set_delete();

-- Additive propagation: never automatically remove a manually curated membership.
CREATE FUNCTION propagate_source_affiliations(p_source_id uuid, p_signal_id uuid DEFAULT NULL)
RETURNS void LANGUAGE plpgsql AS $$
BEGIN
    PERFORM pg_advisory_xact_lock(47653, 1);
    INSERT INTO signal_set_members (set_id, signal_id)
    SELECT member_set.set_id, linked.signal_id
    FROM sources s
    CROSS JOIN LATERAL unnest(s.affiliations) AS member_set(set_id)
    JOIN signal_sources linked ON linked.source_id = s.id
    WHERE s.id = p_source_id AND (p_signal_id IS NULL OR linked.signal_id = p_signal_id)
    ON CONFLICT DO NOTHING;

    -- New links can include previously reviewed signals; update persisted set averages.
    UPDATE signal_sets ss SET
        weight = COALESCE((SELECT avg(sig.weight) FROM signal_set_members m
                           JOIN signals sig ON sig.id = m.signal_id WHERE m.set_id = ss.id), 0),
        rating = COALESCE((SELECT avg(sig.rating) FROM signal_set_members m
                           JOIN signals sig ON sig.id = m.signal_id WHERE m.set_id = ss.id), 0),
        performance_score = COALESCE((SELECT avg(sig.performance_score) FROM signal_set_members m
                                     JOIN signals sig ON sig.id = m.signal_id WHERE m.set_id = ss.id), 0)
    WHERE ss.id IN (SELECT unnest(affiliations) FROM sources WHERE id = p_source_id);
END $$;

CREATE FUNCTION source_affiliations_changed() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF OLD.affiliations IS DISTINCT FROM NEW.affiliations THEN
        PERFORM propagate_source_affiliations(NEW.id);
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER sources_propagate_affiliations_after_update
AFTER UPDATE OF affiliations ON sources FOR EACH ROW
EXECUTE FUNCTION source_affiliations_changed();

CREATE FUNCTION signal_source_link_created() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    PERFORM propagate_source_affiliations(NEW.source_id, NEW.signal_id);
    RETURN NEW;
END $$;
CREATE TRIGGER signal_sources_propagate_after_insert
AFTER INSERT ON signal_sources FOR EACH ROW
EXECUTE FUNCTION signal_source_link_created();

COMMIT;
