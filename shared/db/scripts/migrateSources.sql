-- ONE-OFF, FORWARD-ONLY, populated UUID-schema upgrade.
-- Requires a verified pg_dump backup and an explicit operator run. Never run at app startup.
-- Retain publication UUIDs and citation relationships; fold book-set links into signal_sets.source_id.
BEGIN;
LOCK TABLE publications, books, signal_publications, signal_proposal_publications, signal_sets IN ACCESS EXCLUSIVE MODE;

-- Book-only sources keep their existing book UUID. For matching publication URLs,
-- reuse the canonical publication UUID rather than creating a duplicate source.
ALTER TABLE publications RENAME TO sources;
ALTER TABLE sources ALTER COLUMN type TYPE text USING type::text;
ALTER TABLE sources ADD COLUMN affiliations uuid[] NOT NULL DEFAULT '{}'::uuid[];
ALTER TABLE sources ADD COLUMN last_reviewed_commit_sha text;
ALTER INDEX publications_type_url_uq RENAME TO sources_type_url_uq;

ALTER TABLE signal_publications RENAME TO signal_sources;
ALTER TABLE signal_sources RENAME COLUMN publication_id TO source_id;
ALTER TABLE signal_proposal_publications RENAME TO signal_proposal_sources;
ALTER TABLE signal_proposal_sources RENAME COLUMN publication_id TO source_id;

ALTER TABLE signal_sets ADD COLUMN source_id uuid;
INSERT INTO sources (id, type, title, url)
SELECT DISTINCT ON (b.url) b.id, 'book', b.title, b.url
FROM books b
WHERE NOT EXISTS (SELECT 1 FROM sources s WHERE s.type = 'book' AND s.url = b.url)
ORDER BY b.url, b.id;
UPDATE signal_sets ss
SET source_id = s.id
FROM books b JOIN sources s ON s.type = 'book' AND s.url = b.url
WHERE ss.id = b.signal_set_id;
ALTER TABLE signal_sets
    ADD CONSTRAINT signal_sets_source_id_fk FOREIGN KEY (source_id) REFERENCES sources(id) ON DELETE SET NULL;

-- Removing the old metadata is intentional. Preserve a backup to recover if necessary.
DROP TABLE books;
ALTER TABLE sources
    DROP COLUMN slug,
    DROP COLUMN year,
    DROP COLUMN publisher,
    DROP COLUMN authors,
    DROP COLUMN created_at;
DROP TYPE publication_type;

ALTER TABLE sources
    ADD CONSTRAINT sources_type_valid CHECK (type IN ('book', 'article', 'repository')),
    ADD CONSTRAINT sources_title_valid CHECK (length(btrim(title)) BETWEEN 1 AND 300),
    ADD CONSTRAINT sources_url_valid CHECK (url IS NULL OR (length(url) <= 2048 AND url ~* '^https?://[^/@[:space:]]+([/?#]|$)')),
    ADD CONSTRAINT sources_commit_repository_only CHECK (
        last_reviewed_commit_sha IS NULL OR
        (type = 'repository' AND last_reviewed_commit_sha ~ '^[0-9a-f]{40}([0-9a-f]{24})?$')
    );
COMMIT;

-- Install additional triggers AFTER successful commit (only once):
-- psql "$DATABASE_URL" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/installSourceAffiliations.sql
