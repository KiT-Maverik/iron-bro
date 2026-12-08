-- ONE-OFF, FORWARD-ONLY, populated UUID-schema upgrade.
-- Requires a verified pg_dump backup and an explicit operator run. Never run at app startup.
-- Retain publication UUIDs and citation relationships; fold book-set links into signal_sets.source_id.
BEGIN;
LOCK TABLE publications, books, signal_publications, signal_proposal_publications, signal_sets IN ACCESS EXCLUSIVE MODE;

-- Source identity is a (type, URL) key. Refuse ambiguous books rather than
-- silently discarding distinct titles/editions with DISTINCT ON / LIMIT 1.
DO $preflight$
BEGIN
    IF EXISTS (
        SELECT 1 FROM books b JOIN publications p
          ON p.type = 'book' AND p.url = b.url
        WHERE p.title IS DISTINCT FROM b.title
    ) OR EXISTS (
        SELECT 1 FROM books GROUP BY url HAVING count(DISTINCT title) > 1
    ) THEN
        RAISE EXCEPTION 'Ambiguous books sharing a URL have different titles; reconcile them before migrating';
    END IF;
    -- Refuse common non-canonical host-only URLs even when JS preflight was missed.
    -- The operator's JS preflight checks all WHATWG URL canonicalization cases.
    IF EXISTS (
        SELECT 1 FROM publications WHERE url ~* '^https?://[^/?#]+$'
    ) OR EXISTS (
        SELECT 1 FROM books WHERE url ~* '^https?://[^/?#]+$'
    ) THEN
        RAISE EXCEPTION 'Non-canonical source URLs; run checkSourceUrlsBeforeMigration.mjs before migrating';
    END IF;
    IF EXISTS (
        SELECT 1 FROM books b JOIN publications p ON p.id = b.id
        WHERE p.type <> 'book' OR p.title IS DISTINCT FROM b.title OR p.url IS DISTINCT FROM b.url
    ) THEN
        RAISE EXCEPTION 'Book UUID collides with an incompatible publication; reconcile before migrating';
    END IF;
END
$preflight$;

-- Book-only sources keep their existing book UUID. For matching publication URLs,
-- reuse the canonical publication UUID rather than creating a duplicate source.
ALTER TABLE publications RENAME TO sources;
ALTER TABLE sources ALTER COLUMN type TYPE text USING type::text;
ALTER TABLE sources ADD COLUMN affiliations uuid[] NOT NULL DEFAULT '{}'::uuid[];
ALTER TABLE sources ADD COLUMN last_reviewed_commit_sha text;
ALTER INDEX publications_type_url_uq RENAME TO sources_type_url_uq;
-- Remove the old mandatory slug before inserting new book-only sources.
ALTER TABLE sources DROP COLUMN slug;

ALTER TABLE signal_publications RENAME TO signal_sources;
ALTER TABLE signal_sources RENAME COLUMN publication_id TO source_id;
ALTER TABLE signal_sources RENAME CONSTRAINT signal_publications_pk TO signal_sources_pk;
ALTER INDEX signal_publications_publication_idx RENAME TO signal_sources_source_idx;
ALTER TABLE signal_proposal_publications RENAME TO signal_proposal_sources;
ALTER TABLE signal_proposal_sources RENAME COLUMN publication_id TO source_id;
ALTER TABLE signal_proposal_sources RENAME CONSTRAINT signal_proposal_publications_pk TO signal_proposal_sources_pk;
ALTER INDEX signal_proposal_publications_publication_idx RENAME TO signal_proposal_sources_source_idx;

ALTER TABLE signal_sets ADD COLUMN source_id uuid;
INSERT INTO sources (id, type, title, url)
SELECT DISTINCT ON (b.url, CASE WHEN b.url IS NULL THEN b.title ELSE NULL END)
       b.id, 'book', b.title, b.url
FROM books b
WHERE NOT EXISTS (
    SELECT 1 FROM sources s
    WHERE s.type = 'book'
      AND ((b.url IS NOT NULL AND s.url = b.url) OR (b.url IS NULL AND s.url IS NULL AND s.title = b.title))
)
ORDER BY b.url, CASE WHEN b.url IS NULL THEN b.title ELSE NULL END, b.id;
UPDATE signal_sets ss
SET source_id = (
    SELECT s.id
    FROM books b JOIN sources s
        ON s.type = 'book'
       AND ((b.url IS NOT NULL AND s.url = b.url) OR (b.url IS NULL AND s.url IS NULL AND s.title = b.title))
    WHERE b.signal_set_id = ss.id
    ORDER BY s.id LIMIT 1
)
WHERE EXISTS (SELECT 1 FROM books b WHERE b.signal_set_id = ss.id);
ALTER TABLE signal_sets
    ADD CONSTRAINT signal_sets_source_id_sources_id_fk FOREIGN KEY (source_id) REFERENCES sources(id) ON DELETE SET NULL;

-- Removing the old metadata is intentional. Preserve a backup to recover if necessary.
DROP TABLE books;
ALTER TABLE sources
    DROP COLUMN year,
    DROP COLUMN publisher,
    DROP COLUMN authors,
    DROP COLUMN created_at;
DROP TYPE publication_type;

-- Retire old publication-specific names so upgraded and fresh Source schemas
-- enforce exactly the same text hygiene constraints.
ALTER TABLE sources
    DROP CONSTRAINT IF EXISTS publications_title_valid,
    DROP CONSTRAINT IF EXISTS publications_url_valid;
ALTER TABLE sources
    ADD CONSTRAINT sources_type_valid CHECK (type IN ('book', 'article', 'repository')),
    ADD CONSTRAINT sources_repository_url_required CHECK (type <> 'repository' OR url IS NOT NULL),
    ADD CONSTRAINT sources_title_valid CHECK (length(btrim(title)) BETWEEN 1 AND 300 AND title !~ '[[:cntrl:]]'),
    ADD CONSTRAINT sources_url_valid CHECK (url IS NULL OR (length(url) <= 2048 AND url ~* '^https?://[^/@[:space:]]+([/?#]|$)' AND url !~ '[[:cntrl:]]')),
    ADD CONSTRAINT sources_commit_repository_only CHECK (
        last_reviewed_commit_sha IS NULL OR
        (type = 'repository' AND last_reviewed_commit_sha ~ '^[0-9a-f]{40}([0-9a-f]{24})?$')
    );
COMMIT;

-- Install additional triggers AFTER successful commit (only once):
-- psql "$DATABASE_URL" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/installSourceAffiliations.sql

        UNION ALL
        SELECT 1 FROM books WHERE url ~* '^https?://[^/?#]+
        WHERE p.type <> 'book' OR p.title IS DISTINCT FROM b.title OR p.url IS DISTINCT FROM b.url
    ) THEN
        RAISE EXCEPTION 'Book UUID collides with an incompatible publication; reconcile before migrating';
    END IF;
END
$preflight$;

-- Book-only sources keep their existing book UUID. For matching publication URLs,
-- reuse the canonical publication UUID rather than creating a duplicate source.
ALTER TABLE publications RENAME TO sources;
ALTER TABLE sources ALTER COLUMN type TYPE text USING type::text;
ALTER TABLE sources ADD COLUMN affiliations uuid[] NOT NULL DEFAULT '{}'::uuid[];
ALTER TABLE sources ADD COLUMN last_reviewed_commit_sha text;
ALTER INDEX publications_type_url_uq RENAME TO sources_type_url_uq;
-- Remove the old mandatory slug before inserting new book-only sources.
ALTER TABLE sources DROP COLUMN slug;

ALTER TABLE signal_publications RENAME TO signal_sources;
ALTER TABLE signal_sources RENAME COLUMN publication_id TO source_id;
ALTER TABLE signal_sources RENAME CONSTRAINT signal_publications_pk TO signal_sources_pk;
ALTER INDEX signal_publications_publication_idx RENAME TO signal_sources_source_idx;
ALTER TABLE signal_proposal_publications RENAME TO signal_proposal_sources;
ALTER TABLE signal_proposal_sources RENAME COLUMN publication_id TO source_id;
ALTER TABLE signal_proposal_sources RENAME CONSTRAINT signal_proposal_publications_pk TO signal_proposal_sources_pk;
ALTER INDEX signal_proposal_publications_publication_idx RENAME TO signal_proposal_sources_source_idx;

ALTER TABLE signal_sets ADD COLUMN source_id uuid;
INSERT INTO sources (id, type, title, url)
SELECT DISTINCT ON (b.url, CASE WHEN b.url IS NULL THEN b.title ELSE NULL END)
       b.id, 'book', b.title, b.url
FROM books b
WHERE NOT EXISTS (
    SELECT 1 FROM sources s
    WHERE s.type = 'book'
      AND ((b.url IS NOT NULL AND s.url = b.url) OR (b.url IS NULL AND s.url IS NULL AND s.title = b.title))
)
ORDER BY b.url, CASE WHEN b.url IS NULL THEN b.title ELSE NULL END, b.id;
UPDATE signal_sets ss
SET source_id = (
    SELECT s.id
    FROM books b JOIN sources s
        ON s.type = 'book'
       AND ((b.url IS NOT NULL AND s.url = b.url) OR (b.url IS NULL AND s.url IS NULL AND s.title = b.title))
    WHERE b.signal_set_id = ss.id
    ORDER BY s.id LIMIT 1
)
WHERE EXISTS (SELECT 1 FROM books b WHERE b.signal_set_id = ss.id);
ALTER TABLE signal_sets
    ADD CONSTRAINT signal_sets_source_id_sources_id_fk FOREIGN KEY (source_id) REFERENCES sources(id) ON DELETE SET NULL;

-- Removing the old metadata is intentional. Preserve a backup to recover if necessary.
DROP TABLE books;
ALTER TABLE sources
    DROP COLUMN year,
    DROP COLUMN publisher,
    DROP COLUMN authors,
    DROP COLUMN created_at;
DROP TYPE publication_type;

-- Retire old publication-specific names so upgraded and fresh Source schemas
-- enforce exactly the same text hygiene constraints.
ALTER TABLE sources
    DROP CONSTRAINT IF EXISTS publications_title_valid,
    DROP CONSTRAINT IF EXISTS publications_url_valid;
ALTER TABLE sources
    ADD CONSTRAINT sources_type_valid CHECK (type IN ('book', 'article', 'repository')),
    ADD CONSTRAINT sources_repository_url_required CHECK (type <> 'repository' OR url IS NOT NULL),
    ADD CONSTRAINT sources_title_valid CHECK (length(btrim(title)) BETWEEN 1 AND 300 AND title !~ '[[:cntrl:]]'),
    ADD CONSTRAINT sources_url_valid CHECK (url IS NULL OR (length(url) <= 2048 AND url ~* '^https?://[^/@[:space:]]+([/?#]|$)' AND url !~ '[[:cntrl:]]')),
    ADD CONSTRAINT sources_commit_repository_only CHECK (
        last_reviewed_commit_sha IS NULL OR
        (type = 'repository' AND last_reviewed_commit_sha ~ '^[0-9a-f]{40}([0-9a-f]{24})?$')
    );
COMMIT;

-- Install additional triggers AFTER successful commit (only once):
-- psql "$DATABASE_URL" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/installSourceAffiliations.sql

    ) THEN
        RAISE EXCEPTION 'Non-canonical source URLs; run checkSourceUrlsBeforeMigration.mjs before migrating';
    END IF;
    IF EXISTS (
        SELECT 1 FROM books b JOIN publications p ON p.id = b.id
        WHERE p.type <> 'book' OR p.title IS DISTINCT FROM b.title OR p.url IS DISTINCT FROM b.url
    ) THEN
        RAISE EXCEPTION 'Book UUID collides with an incompatible publication; reconcile before migrating';
    END IF;
END
$preflight$;

-- Book-only sources keep their existing book UUID. For matching publication URLs,
-- reuse the canonical publication UUID rather than creating a duplicate source.
ALTER TABLE publications RENAME TO sources;
ALTER TABLE sources ALTER COLUMN type TYPE text USING type::text;
ALTER TABLE sources ADD COLUMN affiliations uuid[] NOT NULL DEFAULT '{}'::uuid[];
ALTER TABLE sources ADD COLUMN last_reviewed_commit_sha text;
ALTER INDEX publications_type_url_uq RENAME TO sources_type_url_uq;
-- Remove the old mandatory slug before inserting new book-only sources.
ALTER TABLE sources DROP COLUMN slug;

ALTER TABLE signal_publications RENAME TO signal_sources;
ALTER TABLE signal_sources RENAME COLUMN publication_id TO source_id;
ALTER TABLE signal_sources RENAME CONSTRAINT signal_publications_pk TO signal_sources_pk;
ALTER INDEX signal_publications_publication_idx RENAME TO signal_sources_source_idx;
ALTER TABLE signal_proposal_publications RENAME TO signal_proposal_sources;
ALTER TABLE signal_proposal_sources RENAME COLUMN publication_id TO source_id;
ALTER TABLE signal_proposal_sources RENAME CONSTRAINT signal_proposal_publications_pk TO signal_proposal_sources_pk;
ALTER INDEX signal_proposal_publications_publication_idx RENAME TO signal_proposal_sources_source_idx;

ALTER TABLE signal_sets ADD COLUMN source_id uuid;
INSERT INTO sources (id, type, title, url)
SELECT DISTINCT ON (b.url, CASE WHEN b.url IS NULL THEN b.title ELSE NULL END)
       b.id, 'book', b.title, b.url
FROM books b
WHERE NOT EXISTS (
    SELECT 1 FROM sources s
    WHERE s.type = 'book'
      AND ((b.url IS NOT NULL AND s.url = b.url) OR (b.url IS NULL AND s.url IS NULL AND s.title = b.title))
)
ORDER BY b.url, CASE WHEN b.url IS NULL THEN b.title ELSE NULL END, b.id;
UPDATE signal_sets ss
SET source_id = (
    SELECT s.id
    FROM books b JOIN sources s
        ON s.type = 'book'
       AND ((b.url IS NOT NULL AND s.url = b.url) OR (b.url IS NULL AND s.url IS NULL AND s.title = b.title))
    WHERE b.signal_set_id = ss.id
    ORDER BY s.id LIMIT 1
)
WHERE EXISTS (SELECT 1 FROM books b WHERE b.signal_set_id = ss.id);
ALTER TABLE signal_sets
    ADD CONSTRAINT signal_sets_source_id_sources_id_fk FOREIGN KEY (source_id) REFERENCES sources(id) ON DELETE SET NULL;

-- Removing the old metadata is intentional. Preserve a backup to recover if necessary.
DROP TABLE books;
ALTER TABLE sources
    DROP COLUMN year,
    DROP COLUMN publisher,
    DROP COLUMN authors,
    DROP COLUMN created_at;
DROP TYPE publication_type;

-- Retire old publication-specific names so upgraded and fresh Source schemas
-- enforce exactly the same text hygiene constraints.
ALTER TABLE sources
    DROP CONSTRAINT IF EXISTS publications_title_valid,
    DROP CONSTRAINT IF EXISTS publications_url_valid;
ALTER TABLE sources
    ADD CONSTRAINT sources_type_valid CHECK (type IN ('book', 'article', 'repository')),
    ADD CONSTRAINT sources_repository_url_required CHECK (type <> 'repository' OR url IS NOT NULL),
    ADD CONSTRAINT sources_title_valid CHECK (length(btrim(title)) BETWEEN 1 AND 300 AND title !~ '[[:cntrl:]]'),
    ADD CONSTRAINT sources_url_valid CHECK (url IS NULL OR (length(url) <= 2048 AND url ~* '^https?://[^/@[:space:]]+([/?#]|$)' AND url !~ '[[:cntrl:]]')),
    ADD CONSTRAINT sources_commit_repository_only CHECK (
        last_reviewed_commit_sha IS NULL OR
        (type = 'repository' AND last_reviewed_commit_sha ~ '^[0-9a-f]{40}([0-9a-f]{24})?$')
    );
COMMIT;

-- Install additional triggers AFTER successful commit (only once):
-- psql "$DATABASE_URL" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/installSourceAffiliations.sql
