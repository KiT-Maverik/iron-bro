-- Forward-only optional migration for an EXISTING database. Back up first.
-- Fresh installations should use the canonical Drizzle schema instead.
BEGIN;
ALTER TABLE signal_sets ADD COLUMN IF NOT EXISTS type text;
-- Only the relational book link establishes an unambiguous classification.
UPDATE signal_sets AS s SET type = 'book'
WHERE (s.type IS NULL OR s.type = 'other')
  AND EXISTS (SELECT 1 FROM books AS b WHERE b.signal_set_id = s.id);
-- Unknown historic classifications are not inferred from their names.
UPDATE signal_sets SET type = 'other' WHERE type IS NULL;
ALTER TABLE signal_sets ALTER COLUMN type SET DEFAULT 'other', ALTER COLUMN type SET NOT NULL;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'signal_sets'::regclass AND conname = 'signal_sets_type_valid') THEN
    ALTER TABLE signal_sets ADD CONSTRAINT signal_sets_type_valid
    CHECK (type IN ('ai-providers','big-tech','book','community','dynamic','faang','legend','other','standard'));
  END IF;
END $$;
COMMIT;
