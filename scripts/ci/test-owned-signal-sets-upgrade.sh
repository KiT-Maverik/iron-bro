#!/usr/bin/env bash
# Populated upgrade rehearsal. Runs ONLY on ephemeral GitHub Actions PostgreSQL.
set -euo pipefail
if [[ "${CI:-}" != "true" || "${GITHUB_ACTIONS:-}" != "true" ||
      -z "${GITHUB_WORKSPACE:-}" || "${DATABASE_URL:-}" != "postgres://postgres:postgres@localhost:5432/iron_bro_test" ]]; then
    echo "Refusing Signal Set migration test outside ephemeral CI database" >&2
    exit 1
fi

export PGPASSWORD=postgres
database_name=iron_bro_signal_sets_upgrade_ci
database_url="postgres://postgres:postgres@localhost:5432/$database_name"
createdb -h localhost -U postgres "$database_name"

# Initialize a disposable *destination* schema and recreate the old private
# tables to represent a populated pre-consolidation installation.
DATABASE_URL="$database_url" npm run -w @iron-bro/db db:push -- --force
psql "$database_url" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/installSignalIndexAllocation.sql

psql "$database_url" -X -v ON_ERROR_STOP=1 <<'SQL'
CREATE TABLE private_signal_sets (
    id uuid PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name text NOT NULL,
    description text,
    revision integer NOT NULL DEFAULT 1,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX private_sets_owner_name_uq ON private_signal_sets(user_id, name);
CREATE TABLE private_signal_set_members (
    set_id uuid NOT NULL REFERENCES private_signal_sets(id) ON DELETE CASCADE,
    signal_id uuid NOT NULL REFERENCES signals(id) ON DELETE RESTRICT,
    PRIMARY KEY (set_id, signal_id)
);
CREATE TABLE signal_set_statistics (
    set_id uuid PRIMARY KEY REFERENCES signal_sets(id) ON DELETE CASCADE,
    delivery_count bigint NOT NULL DEFAULT 0
);

INSERT INTO users (id) VALUES
 ('11111111-1111-4111-8111-111111111111'),
 ('22222222-2222-4222-8222-222222222222');
INSERT INTO signal_sets (id, slug, name, type, visibility) VALUES
 ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'existing-catalog-set', 'Existing book set', 'book', 'public');
INSERT INTO signals (
  id, slug, name, summary, source, category, areas,
  problem, consequences, detection, recommendations, exceptions
) VALUES
 ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'existing-set-signal-one', 'Signal one', 'Signal one summary',
  'human', 'CDQ', ARRAY['backend']::signal_area[], 'P', 'C', 'D', 'R', 'E'),
 ('cccccccc-cccc-4ccc-8ccc-cccccccccccc', 'existing-set-signal-two', 'Signal two', 'Signal two summary',
  'human', 'CDQ', ARRAY['backend']::signal_area[], 'P', 'C', 'D', 'R', 'E');
INSERT INTO signal_set_members (set_id, signal_id)
VALUES ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb');
INSERT INTO signal_set_statistics (set_id,delivery_count)
VALUES ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 42);
INSERT INTO private_signal_sets (id, user_id, name, description, revision, created_at, updated_at) VALUES
 ('dddddddd-dddd-4ddd-8ddd-dddddddddddd', '11111111-1111-4111-8111-111111111111',
  'Private project checks', 'An existing owner-private set', 7, '2026-01-02T03:04:05Z', '2026-02-03T04:05:06Z'),
 ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee', '22222222-2222-4222-8222-222222222222',
  'Private security checks', NULL, 3, '2026-03-04T05:06:07Z', '2026-04-05T06:07:08Z');
INSERT INTO private_signal_set_members (set_id, signal_id) VALUES
 ('dddddddd-dddd-4ddd-8ddd-dddddddddddd', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'),
 ('dddddddd-dddd-4ddd-8ddd-dddddddddddd', 'cccccccc-cccc-4ccc-8ccc-cccccccccccc'),
 ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee', 'cccccccc-cccc-4ccc-8ccc-cccccccccccc');

-- Deliberate unique-name collision: the migration must roll back atomically.
INSERT INTO signal_sets (id, slug, owner_user_id, visibility, type, name)
VALUES ('ffffffff-ffff-4fff-8fff-ffffffffffff',
        'test-collision', '11111111-1111-4111-8111-111111111111',
        'private', 'community', 'Private project checks');
SQL

if psql "$database_url" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateOwnedCommunitySignalSets.sql > /dev/null 2>&1; then
    echo "FAIL: migration accepted conflicting owner/name" >&2
    exit 1
fi
psql "$database_url" -X -v ON_ERROR_STOP=1 <<'SQL'
DO $$
BEGIN
 IF to_regclass('private_signal_sets') IS NULL OR to_regclass('private_signal_set_members') IS NULL THEN
     RAISE EXCEPTION 'Failure path dropped legacy tables';
 END IF;
 IF (SELECT count(*) FROM signal_sets WHERE id IN (
    'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
    'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee')) <> 0 THEN
     RAISE EXCEPTION 'Failure path partially imported private sets';
 END IF;
 IF (SELECT count(*) FROM private_signal_set_members) <> 3 THEN
     RAISE EXCEPTION 'Failure path changed legacy memberships';
 END IF;
END $$;
DELETE FROM signal_sets WHERE slug='test-collision';
SQL

psql "$database_url" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateOwnedCommunitySignalSets.sql
psql "$database_url" -X -v ON_ERROR_STOP=1 <<'SQL'
DO $$
BEGIN
 IF to_regclass('private_signal_sets') IS NOT NULL OR
    to_regclass('private_signal_set_members') IS NOT NULL OR
    to_regclass('signal_set_statistics') IS NOT NULL THEN
     RAISE EXCEPTION 'Legacy tables were not removed';
 END IF;
 IF (SELECT count(*) FROM signal_sets) <> 3 OR (SELECT count(*) FROM signal_set_members) <> 4 THEN
     RAISE EXCEPTION 'One or more Signal Sets or memberships were lost';
 END IF;
 IF NOT EXISTS (
   SELECT 1 FROM signal_sets
   WHERE id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa' AND visibility = 'public'
     AND type = 'book' AND owner_user_id IS NULL
 ) THEN
     RAISE EXCEPTION 'Original public catalog set was modified';
 END IF;
 IF NOT EXISTS (
   SELECT 1 FROM signal_sets
   WHERE id='dddddddd-dddd-4ddd-8ddd-dddddddddddd'
     AND type='community' AND visibility='private'
     AND owner_user_id='11111111-1111-4111-8111-111111111111'
     AND name='Private project checks'
     AND description='An existing owner-private set'
     AND revision=7 AND created_at='2026-01-02T03:04:05Z'
     AND updated_at='2026-02-03T04:05:06Z'
 ) THEN
     RAISE EXCEPTION 'Private set ownership, identity or metadata was lost';
 END IF;
 IF (SELECT count(*) FROM signal_set_members
     WHERE set_id='dddddddd-dddd-4ddd-8ddd-dddddddddddd') <> 2 THEN
     RAISE EXCEPTION 'Private membership was not preserved';
 END IF;
END $$;
SQL

# The migration may be retried without duplicating data.
psql "$database_url" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateOwnedCommunitySignalSets.sql
[[ "$(psql "$database_url" -XAt -v ON_ERROR_STOP=1 -c 'SELECT count(*) FROM signal_sets')" == "3" ]]
[[ "$(psql "$database_url" -XAt -v ON_ERROR_STOP=1 -c 'SELECT count(*) FROM signal_set_members')" == "4" ]]
# CHECK constraints must prevent creating private orphan entries and relabeling owned sets.
if psql "$database_url" -X -v ON_ERROR_STOP=1 -c "UPDATE signal_sets SET visibility='private' WHERE slug='existing-catalog-set'" > /dev/null 2>&1; then
    echo "FAIL: ownerless private set was accepted" >&2
    exit 1
fi
if psql "$database_url" -X -v ON_ERROR_STOP=1 -c "UPDATE signal_sets SET type='book' WHERE id='dddddddd-dddd-4ddd-8ddd-dddddddddddd'" > /dev/null 2>&1; then
    echo "FAIL: owned set could be reclassified as book" >&2
    exit 1
fi
echo "PASS: populated migration, rollback, idempotency, ownership, memberships, privacy constraints"
