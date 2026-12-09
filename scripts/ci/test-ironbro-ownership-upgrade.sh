#!/usr/bin/env bash
# PR #256: disposable CI-only forward migration regression. Never touch live DBs.
set -euo pipefail
if [[ "${CI:-}" != "true" || "${GITHUB_ACTIONS:-}" != "true" ||
      -z "${GITHUB_WORKSPACE:-}" ]]; then
    echo "Refusing ownership migration verification outside GitHub Actions" >&2
    exit 1
fi
case "${GITHUB_EVENT_NAME:-}:${GITHUB_BASE_REF:-}:${GITHUB_REF_NAME:-}" in
    pull_request:integration/iron-bro-2-professional-network:* | \
    pull_request:integration/privacy-network-redesign:* | \
    pull_request:develop:* | \
    pull_request:feat/claim-email-x-registration-funnel:* | \
    pull_request:master:* | push::develop | push::master) ;;
    *) echo "Refusing unexpected event/branch for ownership migration test" >&2; exit 1 ;;
esac

export PGPASSWORD=postgres
database_name=iron_bro_ownership_upgrade_ci
database_url="postgres://postgres:postgres@localhost:5432/$database_name"
createdb -h localhost -U postgres "$database_name"

# Only a brand-new, empty disposable database is allowed to use db:push.
DATABASE_URL="$database_url" npm run -w @iron-bro/db db:push -- --force
psql "$database_url" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/installSignalIndexAllocation.sql

# Simulate the pre-#256 permissive schema. Seed two claimed accounts for one
# owner, plus two unclaimed accounts and a related public signal catalog.
psql "$database_url" -X -v ON_ERROR_STOP=1 <<'SQL'
DROP INDEX ironbros_owner_meatbag_uq;
CREATE INDEX ironbros_owner_idx ON ironbros(owner_meatbag_id);
INSERT INTO meatbags (email) VALUES ('duplicate-owner@example.test');
INSERT INTO users DEFAULT VALUES;
INSERT INTO users DEFAULT VALUES;
INSERT INTO users DEFAULT VALUES;
INSERT INTO users DEFAULT VALUES;
WITH numbered AS (
    SELECT id, row_number() OVER (ORDER BY id) AS seq FROM users
)
INSERT INTO ironbros (user_id, username, display_name, owner_meatbag_id, claimed_at)
SELECT numbered.id,
       CASE seq WHEN 1 THEN 'ownership-first' WHEN 2 THEN 'ownership-second'
                WHEN 3 THEN 'ownership-unclaimed-a' ELSE 'ownership-unclaimed-b' END,
       'Ownership migration fixture',
       CASE WHEN seq <= 2 THEN (SELECT id FROM meatbags LIMIT 1) ELSE NULL END,
       CASE WHEN seq <= 2 THEN now() ELSE NULL END
FROM numbered;
INSERT INTO sources (type, title, url)
VALUES ('book', 'Ownership preservation fixture', 'https://example.test/books/ownership');
INSERT INTO signal_sets (slug, name, source_id)
SELECT 'ownership-fixture-set', 'Ownership fixture set', id FROM sources
WHERE title='Ownership preservation fixture';
INSERT INTO signals (slug, name, summary, source, category, areas, problem, consequences, detection, recommendations, exceptions)
VALUES ('ownership-fixture-signal', 'Ownership fixture signal', 'Catalog preservation',
        'human', 'CDQ', ARRAY['backend']::signal_area[],
        'Problem', 'Consequence', 'Detection', 'Recommendation', 'Exception');
INSERT INTO signal_set_members (set_id, signal_id)
SELECT ss.id, s.id FROM signal_sets ss CROSS JOIN signals s
WHERE ss.slug='ownership-fixture-set' AND s.slug='ownership-fixture-signal';
SQL

# All IDs and rows, including catalog relationships, must survive both failure
# and success of the forward-only migration without any implicit repair.
fingerprint() {
    psql "$database_url" -XAt -v ON_ERROR_STOP=1 <<'SQL'
SELECT md5(
    coalesce((SELECT jsonb_agg(to_jsonb(t) ORDER BY id)::text FROM users t), '') || '|' ||
    coalesce((SELECT jsonb_agg(to_jsonb(t) ORDER BY user_id)::text FROM ironbros t), '') || '|' ||
    coalesce((SELECT jsonb_agg(to_jsonb(t) ORDER BY id)::text FROM meatbags t), '') || '|' ||
    coalesce((SELECT jsonb_agg(to_jsonb(t) ORDER BY id)::text FROM sources t), '') || '|' ||
    coalesce((SELECT jsonb_agg(to_jsonb(t) ORDER BY id)::text FROM signal_sets t), '') || '|' ||
    coalesce((SELECT jsonb_agg(to_jsonb(t) ORDER BY id)::text FROM signals t), '') || '|' ||
    coalesce((SELECT jsonb_agg(to_jsonb(t) ORDER BY set_id,signal_id)::text FROM signal_set_members t), '')
);
SQL
}
before="$(fingerprint)"
[[ -n "$before" ]] || exit 1
if psql "$database_url" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateIronbroOwnership.sql >/dev/null 2>&1; then
    echo "SECURITY FAILURE: duplicate owner migration succeeded" >&2; exit 1
fi
[[ "$before" == "$(fingerprint)" ]] || { echo "SECURITY FAILURE: migration failure altered rows" >&2; exit 1; }
[[ "$(psql "$database_url" -XAtc "SELECT to_regclass('ironbros_owner_meatbag_uq') IS NULL")" == "t" ]]

# Simulate deliberate operator remediation in the disposable fixture ONLY:
# unclaim one account without deleting it or its unchanged user/review history.
psql "$database_url" -X -v ON_ERROR_STOP=1 -c "
UPDATE ironbros SET owner_meatbag_id=NULL, claimed_at=NULL
WHERE username='ownership-second'"
remediated="$(fingerprint)"
psql "$database_url" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateIronbroOwnership.sql
[[ "$remediated" == "$(fingerprint)" ]] || { echo "SECURITY FAILURE: successful migration modified rows" >&2; exit 1; }

# Migration must be safe to run twice and keep nullable/unclaimed accounts.
psql "$database_url" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateIronbroOwnership.sql
[[ "$(psql "$database_url" -XAtc 'SELECT count(*) FROM users')" == "4" ]]
[[ "$(psql "$database_url" -XAtc 'SELECT count(*) FROM ironbros')" == "4" ]]
[[ "$(psql "$database_url" -XAtc 'SELECT count(*) FROM ironbros WHERE owner_meatbag_id IS NULL')" == "3" ]]
[[ "$(psql "$database_url" -XAtc 'SELECT count(*) FROM signal_set_members')" == "1" ]]
[[ "$remediated" == "$(fingerprint)" ]] || { echo "SECURITY FAILURE: repeated migration changed catalog" >&2; exit 1; }
if psql "$database_url" -X -v ON_ERROR_STOP=1 -c "
UPDATE ironbros SET owner_meatbag_id=(SELECT id FROM meatbags LIMIT 1), claimed_at=now()
WHERE username='ownership-second'" >/dev/null 2>&1; then
    echo "SECURITY FAILURE: owner uniqueness not enforced" >&2; exit 1
fi
[[ "$remediated" == "$(fingerprint)" ]] || { echo "SECURITY FAILURE: duplicate attempt modified rows" >&2; exit 1; }
echo "PASS: 1:1 owner constraint, NULL owners, populated abort, forward migration, catalog and principal preservation"
