-- One-off migration for installations with existing signals and signal_sets.
-- Apply after a database backup; never infer canonical book IDs from free-form citations.
BEGIN;

ALTER TABLE signal_sets
    ADD COLUMN IF NOT EXISTS description text;
ALTER TABLE signal_sets
    ADD CONSTRAINT signal_sets_description_nonempty
    CHECK (description IS NULL OR length(btrim(description)) > 0);

CREATE TABLE books (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    slug text NOT NULL UNIQUE,
    title text NOT NULL,
    subtitle text,
    description text NOT NULL,
    authors text[] NOT NULL,
    author_description text,
    cover_url text,
    url text,
    isbn text,
    publication_year integer,
    signal_set_id text NOT NULL UNIQUE REFERENCES signal_sets(id) ON DELETE RESTRICT,
    created_at timestamp with time zone NOT NULL DEFAULT now(),
    updated_at timestamp with time zone NOT NULL DEFAULT now(),
    CONSTRAINT books_slug_format CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
    CONSTRAINT books_title_nonempty CHECK (length(btrim(title)) > 0),
    CONSTRAINT books_description_nonempty CHECK (length(btrim(description)) > 0),
    CONSTRAINT books_authors_nonempty CHECK (cardinality(authors) > 0),
    CONSTRAINT books_publication_year_valid CHECK (publication_year IS NULL OR publication_year BETWEEN 1 AND 9999)
);

COMMIT;
