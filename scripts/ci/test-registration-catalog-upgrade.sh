#!/usr/bin/env bash
# Disposable PostgreSQL only: verify registration cleanup preserves a populated
# signal catalog and aborts atomically on ANY unexpected identity data.
set -euo pipefail
if [[ "${CI:-}" != "true" || "${GITHUB_ACTIONS:-}" != "true" ||
      -z "${GITHUB_WORKSPACE:-}" ]]; then
    echo "Refusing registration cleanup regression outside GitHub Actions" >&2
    exit 1
fi
case "${GITHUB_EVENT_NAME:-}:${GITHUB_BASE_REF:-}:${GITHUB_REF_NAME:-}" in
    pull_request:integration/iron-bro-2-professional-network:* | \
    pull_request:integration/privacy-network-redesign:* | \
    pull_request:develop:* | \
    pull_request:feat/claim-email-x-registration-funnel:* | \
    pull_request:master:* | \
    push::develop | push::master) ;;
    *) echo "Refusing unexpected branch/event for registration cleanup test" >&2; exit 1 ;;
esac

export PGPASSWORD=postgres
database_name="iron_bro_registration_cleanup_ci"
database_url="postgres://postgres:postgres@localhost:5432/$database_name"
createdb -h localhost -U postgres "$database_name"

# Drizzle push is permitted ONLY on this newly created, completely EMPTY
# disposable CI database. It must never be used on the populated fixture.
DATABASE_URL="$database_url" npm run -w @iron-bro/db db:push -- --force
psql "$database_url" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/installSignalIndexAllocation.sql

# Seed a connected public catalog (including a book source) and legacy tables
# that might already exist on a partially rolled-out integration installation.
psql "$database_url" -X -v ON_ERROR_STOP=1 <<'SQL'
INSERT INTO sources (type, title, url)
VALUES ('book', 'Catalog preservation fixture', 'https://example.test/books/catalog-preservation');
INSERT INTO signal_sets (slug, name, source_id)
SELECT 'registration-cleanup-set', 'Registration cleanup fixture', id FROM sources
WHERE title='Catalog preservation fixture';
INSERT INTO signals (slug, name, summary, source, category, areas, problem, consequences, detection, recommendations, exceptions)
VALUES ('registration-cleanup-signal', 'Registration cleanup signal',
        'Signal catalog integrity test', 'human', 'CDQ',
        ARRAY['backend']::signal_area[], 'Problem', 'Consequence', 'Detection', 'Recommendation', 'Exception');
INSERT INTO signal_set_members (set_id, signal_id)
SELECT ss.id, s.id FROM signal_sets ss CROSS JOIN signals s
WHERE ss.slug='registration-cleanup-set' AND s.slug='registration-cleanup-signal';
INSERT INTO signal_sources (signal_id, source_id)
SELECT s.id, src.id FROM signals s CROSS JOIN sources src
WHERE s.slug='registration-cleanup-signal' AND src.title='Catalog preservation fixture';

CREATE TABLE agent_claims (id uuid PRIMARY KEY DEFAULT gen_random_uuid());
CREATE TABLE registration_flows (
    claim_id uuid PRIMARY KEY REFERENCES agent_claims(id) ON DELETE CASCADE
);
CREATE TABLE review_web_login_codes (id uuid PRIMARY KEY DEFAULT gen_random_uuid());
CREATE TABLE review_web_sessions (id uuid PRIMARY KEY DEFAULT gen_random_uuid());
SQL

# Snapshot the actual UUIDs, full records, counters and relationship edges.
catalog_fingerprint() {
    psql "$database_url" -XAt -v ON_ERROR_STOP=1 <<'SQL'
SELECT md5(
    coalesce((SELECT jsonb_agg(to_jsonb(t) ORDER BY id)::text FROM signals t), '') || '|' ||
    coalesce((SELECT jsonb_agg(to_jsonb(t) ORDER BY id)::text FROM signal_sets t), '') || '|' ||
    coalesce((SELECT jsonb_agg(to_jsonb(t) ORDER BY id)::text FROM sources t), '') || '|' ||
    coalesce((SELECT jsonb_agg(to_jsonb(t) ORDER BY set_id,signal_id)::text FROM signal_set_members t), '') || '|' ||
    coalesce((SELECT jsonb_agg(to_jsonb(t) ORDER BY signal_id,source_id)::text FROM signal_sources t), '') || '|' ||
    coalesce((SELECT jsonb_agg(to_jsonb(t) ORDER BY category)::text FROM signal_category_counters t), '')
);
SQL
}
before="$(catalog_fingerprint)"
[[ -n "$before" ]] || { echo "Missing catalog fixture" >&2; exit 1; }
# Read-only operator preflight accepts an intact catalog-only database.
psql "$database_url" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/preflightCrossIntegration.sql >/dev/null

# An old user must block migration BEFORE any table is dropped.
psql "$database_url" -X -v ON_ERROR_STOP=1 -c 'INSERT INTO users DEFAULT VALUES'
if psql "$database_url" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/preflightCrossIntegration.sql >/dev/null 2>&1; then
    echo "SECURITY FAILURE: read-only preflight accepted historical identities" >&2; exit 1
fi
if psql "$database_url" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/removeLegacyRegistration.sql >/dev/null 2>&1; then
    echo "SECURITY FAILURE: cleanup accepted populated users" >&2; exit 1
fi
[[ "$(psql "$database_url" -XAtc 'SELECT count(*) FROM users')" == "1" ]]
[[ "$(psql "$database_url" -XAtc "SELECT to_regclass('registration_flows') IS NOT NULL")" == "t" ]]
psql "$database_url" -X -v ON_ERROR_STOP=1 -c 'DELETE FROM users'

# Even without a user, a pending old claim must abort without touching data.
psql "$database_url" -X -v ON_ERROR_STOP=1 -c 'INSERT INTO agent_claims DEFAULT VALUES'
if psql "$database_url" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/preflightCrossIntegration.sql >/dev/null 2>&1; then
    echo "SECURITY FAILURE: read-only preflight accepted legacy claims" >&2; exit 1
fi
if psql "$database_url" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/removeLegacyRegistration.sql >/dev/null 2>&1; then
    echo "SECURITY FAILURE: cleanup accepted populated claims" >&2; exit 1
fi
[[ "$(psql "$database_url" -XAtc 'SELECT count(*) FROM agent_claims')" == "1" ]]
psql "$database_url" -X -v ON_ERROR_STOP=1 -c 'DELETE FROM agent_claims'

# A catalog-only database with no user identity can safely remove old tables.
psql "$database_url" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/removeLegacyRegistration.sql
[[ "$(psql "$database_url" -XAtc "SELECT count(*) FROM pg_class WHERE relname IN ('agent_claims','registration_flows','review_web_login_codes','review_web_sessions') AND relnamespace=current_schema()::regnamespace")" == "0" ]]
[[ "$(psql "$database_url" -XAtc 'SELECT count(*) FROM users')" == "0" ]]
[[ "$(psql "$database_url" -XAtc 'SELECT count(*) FROM signal_set_members')" == "1" ]]
[[ "$(psql "$database_url" -XAtc 'SELECT count(*) FROM signal_sources')" == "1" ]]
after="$(catalog_fingerprint)"
[[ "$before" == "$after" ]] || {
    echo "SECURITY FAILURE: catalog IDs, contents, counter or FK edges changed" >&2; exit 1
}
echo "PASS: catalog UUIDs, contents, signal sets, book sources and relationships unchanged; legacy user/claim guards fail closed"
