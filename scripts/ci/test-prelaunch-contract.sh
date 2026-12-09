#!/usr/bin/env bash
# Disposable CI acceptance for the no-historical-reviews prelaunch contract.
# Preserve existing signals. Never silently erase unexpected review or identity history.
set -euo pipefail
if [[ "${CI:-}" != "true" || "${GITHUB_ACTIONS:-}" != "true" ]]; then
    echo "Refusing schema contract test outside GitHub Actions CI" >&2
    exit 1
fi
export PGPASSWORD=postgres
database_name=iron_bro_prelaunch_contract_ci
db_url="postgres://postgres:postgres@localhost:5432/$database_name"
createdb -h localhost -U postgres "$database_name"
trap 'dropdb -h localhost -U postgres --if-exists "$database_name"' EXIT
DATABASE_URL="$db_url" npm run -w @iron-bro/db db:init:fresh
psql "$db_url" -X -v ON_ERROR_STOP=1 <<'SQL'
INSERT INTO signals (slug,name,summary,source,category,areas,problem,consequences,detection,recommendations,exceptions)
VALUES ('prelaunch-catalog-preservation', 'Prelaunch signal', 'Existing catalog data survives contraction',
        'human', 'CDQ', ARRAY['backend']::signal_area[], 'problem', 'consequences', 'detection',
        'recommendations', 'exceptions');
-- Recreate the retired nullable columns as they existed before #255.
ALTER TABLE signals ADD COLUMN reporter jsonb;
ALTER TABLE signal_proposals ADD COLUMN reporter jsonb;
ALTER TABLE review_sessions ADD COLUMN is_synthetic_legacy boolean NOT NULL DEFAULT false;
ALTER TABLE review_sessions ALTER COLUMN selection_snapshot DROP NOT NULL;
ALTER TABLE review_checks ALTER COLUMN signal_revision_id DROP NOT NULL;
ALTER TABLE anonymous_review_checks ALTER COLUMN signal_revision_id DROP NOT NULL;
UPDATE signals SET reporter='{"private":"must-not-be-silently-dropped"}'::jsonb
WHERE slug='prelaunch-catalog-preservation';
SQL
if psql "$db_url" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateRemovePrelaunchLegacy.sql >/dev/null 2>&1; then
    echo "Contract migration silently discarded a populated reporter column" >&2
    exit 1
fi
test "$(psql "$db_url" -XAtc "SELECT count(*) FROM signals WHERE slug='prelaunch-catalog-preservation' AND reporter IS NOT NULL")" = "1"
psql "$db_url" -X -v ON_ERROR_STOP=1 <<'SQL'
UPDATE signals SET reporter=NULL WHERE slug='prelaunch-catalog-preservation';
INSERT INTO users(auth_issuer,auth_subject) VALUES('prelaunch-contract-ci','review-owner');
INSERT INTO review_sessions(user_id,selection_snapshot)
SELECT id, NULL FROM users WHERE auth_issuer='prelaunch-contract-ci';
SQL
if psql "$db_url" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateRemovePrelaunchLegacy.sql >/dev/null 2>&1; then
    echo "Contract migration silently discarded a populated review session" >&2
    exit 1
fi
test "$(psql "$db_url" -XAtc "SELECT count(*) FROM review_sessions WHERE selection_snapshot IS NULL")" = "1"
psql "$db_url" -X -v ON_ERROR_STOP=1 <<'SQL'
DELETE FROM review_sessions WHERE user_id IN (SELECT id FROM users WHERE auth_issuer='prelaunch-contract-ci');
SQL
psql "$db_url" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateRemovePrelaunchLegacy.sql
# Repeatability: an already-contracted schema with no review history is a no-op.
psql "$db_url" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateRemovePrelaunchLegacy.sql
psql "$db_url" -X -v ON_ERROR_STOP=1 <<'SQL'
DO $verify$
BEGIN
    IF (SELECT count(*) FROM signals WHERE slug='prelaunch-catalog-preservation' AND published_revision_id IS NOT NULL) <> 1
       OR EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=current_schema()
           AND table_name IN ('signals','signal_proposals') AND column_name='reporter')
       OR EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=current_schema()
           AND table_name='review_sessions' AND column_name='is_synthetic_legacy')
       OR EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=current_schema()
           AND ((table_name='review_sessions' AND column_name='selection_snapshot' AND is_nullable='YES')
            OR (table_name IN ('review_checks','anonymous_review_checks')
                AND column_name='signal_revision_id' AND is_nullable='YES')))
    THEN
        RAISE EXCEPTION 'Prelaunch contract test did not preserve signals and remove obsolete columns';
    END IF;
END $verify$;
SQL
DATABASE_URL="$db_url" npm run -w @iron-bro/db db:verify
