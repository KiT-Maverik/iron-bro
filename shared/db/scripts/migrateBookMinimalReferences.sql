-- One-off upgrade for populated develop UUID-schema databases with legacy books metadata.
-- Run only after a verified backup, and only when books still has the legacy columns.
-- Local development database migrated after PR #195 already has four columns; do NOT rerun there.
-- This script never creates signal_books or changes signals / signal_sets / publications / memberships.
-- Preflight invalid URLs: SELECT id, title, url FROM books
-- WHERE url IS NULL OR btrim(url) = '' OR url !~* '^https?://[^/?#[:space:]@]+([/?#][^[:space:]]*)?$';
BEGIN;

DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM books
        WHERE url IS NULL OR btrim(url) = '' OR url !~* '^https?://[^/?#[:space:]@]+([/?#][^[:space:]]*)?$'
    ) THEN
        RAISE EXCEPTION 'books contains missing or invalid HTTP(S) URLs; repair URLs before this migration';
    END IF;
END
$$;

ALTER TABLE books
    DROP CONSTRAINT IF EXISTS books_slug_format,
    DROP CONSTRAINT IF EXISTS books_description_nonempty,
    DROP CONSTRAINT IF EXISTS books_authors_nonempty,
    DROP CONSTRAINT IF EXISTS books_publication_year_valid,
    DROP CONSTRAINT IF EXISTS books_url_nonempty;

ALTER TABLE books
    ALTER COLUMN url SET NOT NULL,
    DROP COLUMN IF EXISTS slug,
    DROP COLUMN IF EXISTS subtitle,
    DROP COLUMN IF EXISTS description,
    DROP COLUMN IF EXISTS authors,
    DROP COLUMN IF EXISTS author_description,
    DROP COLUMN IF EXISTS cover_url,
    DROP COLUMN IF EXISTS isbn,
    DROP COLUMN IF EXISTS publication_year,
    DROP COLUMN IF EXISTS created_at,
    DROP COLUMN IF EXISTS updated_at;

ALTER TABLE books
    ADD CONSTRAINT books_url_nonempty CHECK (length(btrim(url)) > 0),
    ADD CONSTRAINT books_url_http CHECK (url ~* '^https?://[^/?#[:space:]@]+([/?#][^[:space:]]*)?$');

COMMIT;
