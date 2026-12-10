-- Forward-only migration for owner-created PUBLIC Community Signal Sets.
-- Editorial catalog entries remain ownerless and retain their existing type.
-- Run on existing databases before deploying the new web endpoints.
BEGIN;

ALTER TABLE signal_sets ADD COLUMN IF NOT EXISTS owner_user_id uuid;
ALTER TABLE signal_sets ADD COLUMN IF NOT EXISTS revision integer;
UPDATE signal_sets SET revision = 1 WHERE revision IS NULL;
ALTER TABLE signal_sets ALTER COLUMN revision SET DEFAULT 1;
ALTER TABLE signal_sets ALTER COLUMN revision SET NOT NULL;
ALTER TABLE signal_sets ADD COLUMN IF NOT EXISTS created_at timestamptz;
ALTER TABLE signal_sets ADD COLUMN IF NOT EXISTS updated_at timestamptz;
UPDATE signal_sets SET created_at = NOW() WHERE created_at IS NULL;
UPDATE signal_sets SET updated_at = NOW() WHERE updated_at IS NULL;
ALTER TABLE signal_sets ALTER COLUMN created_at SET DEFAULT NOW();
ALTER TABLE signal_sets ALTER COLUMN updated_at SET DEFAULT NOW();
ALTER TABLE signal_sets ALTER COLUMN created_at SET NOT NULL;
ALTER TABLE signal_sets ALTER COLUMN updated_at SET NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conrelid = 'signal_sets'::regclass
      AND conname = 'signal_sets_owner_user_fk'
  ) THEN
    ALTER TABLE signal_sets ADD CONSTRAINT signal_sets_owner_user_fk
      FOREIGN KEY (owner_user_id) REFERENCES users(id) ON DELETE CASCADE;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conrelid = 'signal_sets'::regclass
      AND conname = 'signal_sets_owned_community_valid'
  ) THEN
    ALTER TABLE signal_sets ADD CONSTRAINT signal_sets_owned_community_valid
      CHECK (
        owner_user_id IS NULL OR (
          type = 'community'
          AND source_id IS NULL
          AND length(btrim(name)) BETWEEN 1 AND 120
          AND (description IS NULL OR length(btrim(description)) BETWEEN 1 AND 500)
        )
      );
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conrelid = 'signal_sets'::regclass
      AND conname = 'signal_sets_revision_positive'
  ) THEN
    ALTER TABLE signal_sets ADD CONSTRAINT signal_sets_revision_positive CHECK (revision > 0);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS signal_sets_owner_updated_idx ON signal_sets (owner_user_id, updated_at);
COMMIT;
