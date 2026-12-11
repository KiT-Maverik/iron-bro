-- One canonical Signal Set model: signal_sets + signal_set_members.
-- Forward-only, transactional migration for existing databases. Back up before applying.
-- Existing editorial rows remain public; existing private sets retain IDs, owners,
-- descriptions, revisions, timestamps and memberships.
BEGIN;

ALTER TABLE signal_sets ADD COLUMN IF NOT EXISTS owner_user_id uuid;
ALTER TABLE signal_sets ADD COLUMN IF NOT EXISTS visibility text;
ALTER TABLE signal_sets ADD COLUMN IF NOT EXISTS revision integer;
ALTER TABLE signal_sets ADD COLUMN IF NOT EXISTS created_at timestamptz;
ALTER TABLE signal_sets ADD COLUMN IF NOT EXISTS updated_at timestamptz;

UPDATE signal_sets SET visibility = 'public' WHERE visibility IS NULL;
UPDATE signal_sets SET revision = 1 WHERE revision IS NULL;
UPDATE signal_sets SET created_at = NOW() WHERE created_at IS NULL;
UPDATE signal_sets SET updated_at = NOW() WHERE updated_at IS NULL;
ALTER TABLE signal_sets ALTER COLUMN visibility SET DEFAULT 'public', ALTER COLUMN visibility SET NOT NULL;
ALTER TABLE signal_sets ALTER COLUMN revision SET DEFAULT 1, ALTER COLUMN revision SET NOT NULL;
ALTER TABLE signal_sets ALTER COLUMN created_at SET DEFAULT NOW(), ALTER COLUMN created_at SET NOT NULL;
ALTER TABLE signal_sets ALTER COLUMN updated_at SET DEFAULT NOW(), ALTER COLUMN updated_at SET NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conrelid = 'signal_sets'::regclass
      AND conname = 'signal_sets_owner_user_id_users_id_fk'
  ) THEN
    ALTER TABLE signal_sets ADD CONSTRAINT signal_sets_owner_user_id_users_id_fk
      FOREIGN KEY (owner_user_id) REFERENCES users(id) ON DELETE CASCADE;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conrelid = 'signal_sets'::regclass
      AND conname = 'signal_sets_visibility_valid'
  ) THEN
    ALTER TABLE signal_sets ADD CONSTRAINT signal_sets_visibility_valid
      CHECK (visibility IN ('public', 'private'));
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conrelid = 'signal_sets'::regclass
      AND conname = 'signal_sets_private_owner_valid'
  ) THEN
    ALTER TABLE signal_sets ADD CONSTRAINT signal_sets_private_owner_valid
      CHECK (visibility = 'public' OR owner_user_id IS NOT NULL);
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conrelid = 'signal_sets'::regclass
      AND conname = 'signal_sets_owned_community_valid'
  ) THEN
    ALTER TABLE signal_sets ADD CONSTRAINT signal_sets_owned_community_valid
      CHECK (
        owner_user_id IS NULL OR (
          type = 'community' AND source_id IS NULL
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
CREATE UNIQUE INDEX IF NOT EXISTS signal_sets_owned_name_uq
  ON signal_sets (owner_user_id, name) WHERE owner_user_id IS NOT NULL;

-- The new multi-set Review Profiles relation historically referenced the private
-- table with a composite FK. Remove ONLY that FK inside this same transaction
-- before migrating the private targets; keep existing link rows intact.
DO $$
BEGIN
  IF to_regclass('review_profile_sets') IS NULL THEN
    RAISE EXCEPTION 'Missing review_profile_sets: apply migrateReviewProfileRelationalFilters.sql first';
  END IF;
  ALTER TABLE review_profile_sets DROP CONSTRAINT IF EXISTS review_profile_sets_owner_private_fk;
END $$;

-- Fail instead of silently losing private data when the legacy table relationship is unexpected.
DO $$
DECLARE
  old_sets bigint;
  old_members bigint;
  copied_sets bigint;
  copied_members bigint;
BEGIN
  IF to_regclass('private_signal_sets') IS NOT NULL THEN
    IF to_regclass('private_signal_set_members') IS NULL THEN
      RAISE EXCEPTION 'Missing private_signal_set_members: cannot consolidate private sets safely';
    END IF;
    SELECT count(*) INTO old_sets FROM private_signal_sets;
    SELECT count(*) INTO old_members FROM private_signal_set_members;

    INSERT INTO signal_sets (
      id, slug, name, description, source_id, type, visibility,
      owner_user_id, revision, created_at, updated_at
    )
    SELECT
      s.id, 'private-' || replace(s.id::text, '-', ''), s.name, s.description,
      NULL, 'community', 'private', s.user_id, s.revision, s.created_at, s.updated_at
    FROM private_signal_sets AS s;

    GET DIAGNOSTICS copied_sets = ROW_COUNT;
    IF copied_sets <> old_sets THEN
      RAISE EXCEPTION 'Set migration incomplete: expected %, copied %', old_sets, copied_sets;
    END IF;

    INSERT INTO signal_set_members (set_id, signal_id)
    SELECT set_id, signal_id FROM private_signal_set_members;
    GET DIAGNOSTICS copied_members = ROW_COUNT;
    IF copied_members <> old_members THEN
      RAISE EXCEPTION 'Member migration incomplete: expected %, copied %', old_members, copied_members;
    END IF;

    DROP TABLE private_signal_set_members;
    DROP TABLE private_signal_sets;
  ELSIF to_regclass('private_signal_set_members') IS NOT NULL THEN
    RAISE EXCEPTION 'Orphaned private_signal_set_members table; manual investigation required';
  END IF;
END $$;

-- Preserve the Review Profile-to-Set relationships from the legacy XOR columns.
-- Do not cascade-delete or silently discard links to private sets. Both their
-- owner and UUID have already been migrated to signal_sets above.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_attribute
    WHERE attrelid = 'review_profile_sets'::regclass
      AND attname = 'public_set_id' AND attnum > 0 AND NOT attisdropped
  ) THEN
    ALTER TABLE review_profile_sets ADD COLUMN IF NOT EXISTS set_id uuid;
    UPDATE review_profile_sets
    SET set_id = COALESCE(public_set_id, private_set_id)
    WHERE set_id IS NULL;
    ALTER TABLE review_profile_sets DROP CONSTRAINT IF EXISTS review_profile_sets_one_target;
    ALTER TABLE review_profile_sets DROP COLUMN public_set_id;
    ALTER TABLE review_profile_sets DROP COLUMN private_set_id;
  END IF;
  ALTER TABLE review_profile_sets ALTER COLUMN set_id SET NOT NULL;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'review_profile_sets'::regclass
      AND conname = 'review_profile_sets_set_id_signal_sets_id_fk'
  ) THEN
    ALTER TABLE review_profile_sets ADD CONSTRAINT review_profile_sets_set_id_signal_sets_id_fk
      FOREIGN KEY (set_id) REFERENCES signal_sets(id) ON DELETE RESTRICT;
  END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS review_profile_sets_profile_set_uq
  ON review_profile_sets (review_profile_id, set_id);
CREATE INDEX IF NOT EXISTS review_profile_sets_set_idx
  ON review_profile_sets (set_id);

-- These two triggers prevent cross-owner private links and unsafe privatization.
\ir installOwnedSignalSetProfileGuards.sql

-- Historical set statistics are not authoritative; public statistics use deliveries.
DROP TABLE IF EXISTS signal_set_statistics;

COMMIT;
