#!/usr/bin/env bash
# Runs only on the CI's ephemeral PostgreSQL service. Never touch an existing DB.
set -euo pipefail
if [[ "${CI:-}" != "true" ]]; then
  echo "Review Profile migration test requires CI and its disposable PostgreSQL" >&2
  exit 1
fi
export PGPASSWORD=postgres
db_name=iron_bro_profile_upgrade_ci
db_url="postgres://postgres:postgres@localhost:5432/$db_name"
createdb -h localhost -U postgres "$db_name"
trap 'dropdb -h localhost -U postgres --if-exists "$db_name"' EXIT
DATABASE_URL="$db_url" npm run -w @iron-bro/db db:push -- --force

# Re-create just the pre-upgrade profile table layout on a fresh disposable DB.
psql "$db_url" -X -v ON_ERROR_STOP=1 <<'SQL'
-- Recreate the historical (pre-consolidation) private Set target in this
-- disposable migration fixture only. Live code and canonical tables remain unified.
DROP TABLE review_profile_sets;
CREATE TABLE private_signal_sets (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name text NOT NULL,
    description text,
    revision integer NOT NULL DEFAULT 1,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT private_sets_id_owner_uq UNIQUE (id,user_id)
);
ALTER TABLE review_profiles DROP CONSTRAINT review_profiles_id_owner_uq;
ALTER TABLE private_signal_sets DROP CONSTRAINT private_sets_id_owner_uq;
ALTER TABLE review_profiles
    ADD COLUMN config jsonb NOT NULL DEFAULT '{}'::jsonb,
    DROP COLUMN categories CASCADE,
    DROP COLUMN areas CASCADE,
    DROP COLUMN architecture_styles CASCADE,
    DROP COLUMN languages CASCADE,
    DROP COLUMN frameworks CASCADE,
    DROP COLUMN runtimes CASCADE,
    DROP COLUMN ecosystems CASCADE,
    DROP COLUMN tools CASCADE,
    DROP COLUMN agent_environments CASCADE,
    DROP COLUMN default_mode CASCADE,
    DROP COLUMN default_batch_size CASCADE;
INSERT INTO users(auth_issuer,auth_subject) VALUES ('review-profile-upgrade-test','owner');
INSERT INTO review_profiles(user_id,name,config)
    SELECT id,'Existing profile', '{}'::jsonb FROM users WHERE auth_subject='owner';
SQL

# The destructive upgrade must refuse a nonempty profile table transactionally.
if psql "$db_url" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateReviewProfileRelationalFilters.sql >/dev/null 2>&1; then
  echo "ERROR: migration accepted a nonempty Review Profiles table" >&2
  exit 1
fi
psql "$db_url" -X -v ON_ERROR_STOP=1 <<'SQL'
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM review_profiles WHERE name='Existing profile') THEN
        RAISE EXCEPTION 'Existing profile was lost on rejected migration';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_attribute
        WHERE attrelid='review_profiles'::regclass AND attname='config' AND NOT attisdropped) THEN
        RAISE EXCEPTION 'Migration partially committed despite rejection';
    END IF;
END $$;
DELETE FROM review_profiles WHERE name='Existing profile';
SQL

# Now upgrade the empty table and verify constraints and full-owner deletion.
psql "$db_url" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateReviewProfileRelationalFilters.sql
psql "$db_url" -X -v ON_ERROR_STOP=1 <<'SQL'
INSERT INTO review_profiles(user_id,name,categories,areas,frameworks)
SELECT id,'Valid profile',ARRAY['SEC']::signal_primary_category[],
       ARRAY['frontend','backend']::signal_area[],ARRAY['react']::text[]
FROM users WHERE auth_subject='owner';

DO $$
BEGIN
    BEGIN
        UPDATE review_profiles SET categories=ARRAY['SEC','SEC']::signal_primary_category[]
            WHERE name='Valid profile';
        RAISE EXCEPTION 'Duplicate category accepted';
    EXCEPTION WHEN check_violation THEN NULL; END;
    BEGIN
        UPDATE review_profiles SET areas=ARRAY['frontend',NULL]::signal_area[]
            WHERE name='Valid profile';
        RAISE EXCEPTION 'NULL review area accepted';
    EXCEPTION WHEN check_violation THEN NULL; END;
    BEGIN
        UPDATE review_profiles SET frameworks=ARRAY['react','react']::text[]
            WHERE name='Valid profile';
        RAISE EXCEPTION 'Duplicate framework accepted';
    EXCEPTION WHEN check_violation THEN NULL; END;
    BEGIN
        UPDATE review_profiles SET languages=ARRAY[repeat('x',129)]::text[]
            WHERE name='Valid profile';
        RAISE EXCEPTION 'Oversized technology value accepted';
    EXCEPTION WHEN check_violation THEN NULL; END;
    IF (SELECT categories FROM review_profiles WHERE name='Valid profile')
           <> ARRAY['SEC']::signal_primary_category[] THEN
        RAISE EXCEPTION 'Invalid writes changed an existing profile';
    END IF;
END $$;

INSERT INTO users(auth_issuer,auth_subject) VALUES ('review-profile-upgrade-test','other');
INSERT INTO private_signal_sets(user_id,name)
SELECT id,'Owned set' FROM users WHERE auth_subject='owner';
INSERT INTO review_profile_sets(review_profile_id,user_id,private_set_id)
SELECT p.id,p.user_id,s.id FROM review_profiles p
JOIN private_signal_sets s ON s.user_id=p.user_id
WHERE p.name='Valid profile';

DO $$
BEGIN
    BEGIN
        INSERT INTO review_profile_sets(review_profile_id,user_id,private_set_id)
        SELECT p.id,p.user_id,s.id FROM review_profiles p
        CROSS JOIN private_signal_sets s
        WHERE p.name='Valid profile' AND s.user_id <> p.user_id;
        -- No unrelated private set may exist yet: create one first below.
    EXCEPTION WHEN foreign_key_violation THEN NULL; END;
END $$;

INSERT INTO private_signal_sets(user_id,name)
SELECT id,'Foreign set' FROM users WHERE auth_subject='other';
DO $$
BEGIN
    BEGIN
        INSERT INTO review_profile_sets(review_profile_id,user_id,private_set_id)
        SELECT p.id,p.user_id,s.id FROM review_profiles p
        JOIN private_signal_sets s ON s.name='Foreign set'
        WHERE p.name='Valid profile';
        RAISE EXCEPTION 'Foreign private set accepted';
    EXCEPTION WHEN foreign_key_violation THEN NULL; END;
END $$;

-- Deleting a whole owner must cascade both profile and its linked private set.
DELETE FROM users WHERE auth_subject='owner';
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM review_profiles WHERE name='Valid profile')
      OR EXISTS (SELECT 1 FROM review_profile_sets)
      OR EXISTS (SELECT 1 FROM private_signal_sets WHERE name='Owned set') THEN
        RAISE EXCEPTION 'Owner delete did not cascade Review Profile and private links';
    END IF;
END $$;
SQL
echo "Review Profile populated-upgrade guard, typed arrays and relational ownership verified"
