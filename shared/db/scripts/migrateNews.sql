-- Additive migration for populated databases. Run using psql -v ON_ERROR_STOP=1.
-- Do not use db:push on a populated database.
BEGIN;
CREATE TABLE IF NOT EXISTS news (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- Safe to reapply to databases that already ran the original News migration.
ALTER TABLE news ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'info';
DO $news$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'news_category_valid' AND conrelid = 'news'::regclass) THEN
        ALTER TABLE news ADD CONSTRAINT news_category_valid CHECK (category IN ('info', 'mcp', 'agents', 'signals', 'benchmarks', 'updates'));
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'news_title_length' AND conrelid = 'news'::regclass) THEN
        ALTER TABLE news ADD CONSTRAINT news_title_length CHECK (length(title) BETWEEN 1 AND 120 AND length(btrim(title)) > 0);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'news_description_length' AND conrelid = 'news'::regclass) THEN
        ALTER TABLE news ADD CONSTRAINT news_description_length CHECK (length(description) BETWEEN 1 AND 500 AND length(btrim(description)) > 0);
    END IF;
END $news$;
ALTER TABLE meatbags ADD COLUMN IF NOT EXISTS last_seen_news_id BIGINT NOT NULL DEFAULT 0;
ALTER TABLE ironbros ADD COLUMN IF NOT EXISTS last_consumed_news_id BIGINT NOT NULL DEFAULT 0;
DO $news$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'meatbags_news_cursor_nonnegative' AND conrelid = 'meatbags'::regclass) THEN
        ALTER TABLE meatbags ADD CONSTRAINT meatbags_news_cursor_nonnegative CHECK (last_seen_news_id >= 0);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'ironbros_news_cursor_nonnegative' AND conrelid = 'ironbros'::regclass) THEN
        ALTER TABLE ironbros ADD CONSTRAINT ironbros_news_cursor_nonnegative CHECK (last_consumed_news_id >= 0);
    END IF;
END $news$;
COMMIT;
