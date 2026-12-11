-- Forward-only optional migration for an EXISTING database. Back up first.
-- Fresh installations should use the canonical Drizzle schema instead.
BEGIN;
ALTER TABLE signal_sets ADD COLUMN IF NOT EXISTS type text;
-- The catalog might already have migrated books into sources; never infer types by names.
DO $classify$
BEGIN
  IF to_regclass('books') IS NOT NULL THEN
    UPDATE signal_sets AS s SET type = 'book'
    WHERE (s.type IS NULL OR s.type = 'other')
      AND EXISTS (SELECT 1 FROM books AS b WHERE b.signal_set_id = s.id);
  ELSIF to_regclass('sources') IS NOT NULL AND EXISTS (
    SELECT 1 FROM pg_attribute WHERE attrelid='signal_sets'::regclass
      AND attname='source_id' AND attnum > 0 AND NOT attisdropped
  ) THEN
    UPDATE signal_sets AS s SET type = 'book'
    WHERE (s.type IS NULL OR s.type = 'other')
      AND EXISTS (SELECT 1 FROM sources AS src WHERE src.id=s.source_id AND src.type='book');
  ELSE
    RAISE EXCEPTION 'Cannot infer book signal-set types: neither books nor sources linkage is available';
  END IF;
END $classify$;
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
