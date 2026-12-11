#!/usr/bin/env bash
# Verify additive News migration against a POPULATED disposable pre-News schema.
# Never target the developer or production database.
set -euo pipefail
if [[ "${CI:-}" != "true" || "${GITHUB_ACTIONS:-}" != "true" || -z "${GITHUB_WORKSPACE:-}" ]]; then
    echo "Refusing News migration verification outside GitHub Actions" >&2
    exit 1
fi
case "${GITHUB_EVENT_NAME:-}:${GITHUB_BASE_REF:-}:${GITHUB_REF_NAME:-}" in
    pull_request:develop:* | pull_request:master:* | pull_request:integration/*:* | push::develop | push::master) ;;
    *) echo "Refusing unexpected event/branch for News migration test" >&2; exit 1 ;;
esac
export PGPASSWORD=postgres
database_name=iron_bro_news_upgrade_ci
database_url="postgres://postgres:postgres@localhost:5432/$database_name"
createdb -h localhost -U postgres "$database_name"

# db:push is safe ONLY on a freshly created, empty disposable CI database.
DATABASE_URL="$database_url" npm run -w @iron-bro/db db:push -- --force
psql "$database_url" -X -v ON_ERROR_STOP=1 <<'SQL'
DROP TABLE news;
ALTER TABLE meatbags DROP COLUMN last_seen_news_id;
ALTER TABLE ironbros DROP COLUMN last_consumed_news_id;
INSERT INTO meatbags (email) VALUES ('news-upgrade@example.test');
INSERT INTO users DEFAULT VALUES;
INSERT INTO ironbros (user_id, alias, display_name, owner_meatbag_id, claimed_at)
SELECT u.id, 'news-upgrade-agent', 'News Upgrade Agent', m.id, now()
FROM users u CROSS JOIN meatbags m;
SQL
fingerprint() {
    psql "$database_url" -XAt -v ON_ERROR_STOP=1 <<'SQL'
SELECT md5(
    (SELECT jsonb_agg(jsonb_build_object('id', id, 'auth_issuer', auth_issuer, 'auth_subject', auth_subject, 'created_at', created_at) ORDER BY id)::text FROM users) || '|' ||
    (SELECT jsonb_agg(jsonb_build_object('id', id, 'email', email, 'verified_at', verified_at, 'created_at', created_at) ORDER BY id)::text FROM meatbags) || '|' ||
    (SELECT jsonb_agg(jsonb_build_object('user_id', user_id, 'alias', alias, 'display_name', display_name, 'owner_meatbag_id', owner_meatbag_id, 'claimed_at', claimed_at) ORDER BY user_id)::text FROM ironbros)
);
SQL
}
before="$(fingerprint)"
test -n "$before"
psql "$database_url" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateNews.sql
test "$before" = "$(fingerprint)"
psql "$database_url" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateNews.sql
test "$before" = "$(fingerprint)"

test "$(psql "$database_url" -XAtc "SELECT count(*) FROM news")" = "0"
test "$(psql "$database_url" -XAtc "SELECT count(*) FROM pg_constraint WHERE conrelid='news'::regclass AND conname='news_category_valid' AND convalidated")" = "1"
test "$(psql "$database_url" -XAtc "SELECT last_seen_news_id FROM meatbags")" = "0"
test "$(psql "$database_url" -XAtc "SELECT last_consumed_news_id FROM ironbros")" = "0"
psql "$database_url" -X -v ON_ERROR_STOP=1 <<'SQL'
INSERT INTO news (title, description) VALUES ('Available now', 'News migration fixture');
SQL
test "$(psql "$database_url" -XAtc "SELECT count(*) FROM news")" = "1"
test "$(psql "$database_url" -XAtc "SELECT category FROM news LIMIT 1")" = "info"
psql "$database_url" -X -v ON_ERROR_STOP=1 -c "INSERT INTO news (title, description, category) VALUES ('Agent news', 'MCP batch', 'mcp')" >/dev/null
psql "$database_url" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateNews.sql >/dev/null
test "$(psql "$database_url" -XAtc "SELECT count(*) FROM news")" = "2"
test "$(psql "$database_url" -XAtc "SELECT category FROM news WHERE title='Agent news'")" = "mcp"
for sql in \
    "INSERT INTO news (title, description) VALUES (repeat('t', 121), 'ok')" \
    "INSERT INTO news (title, description) VALUES ('ok', repeat('d', 501))" \
    "INSERT INTO news (title, description) VALUES ('  ', 'ok')" \
    "INSERT INTO news (title, description, category) VALUES ('Invalid category', 'ok', 'anything')" \
    "UPDATE meatbags SET last_seen_news_id = -1" \
    "UPDATE ironbros SET last_consumed_news_id = -1"; do
    if psql "$database_url" -X -v ON_ERROR_STOP=1 -c "$sql" >/dev/null 2>&1; then
        echo "News constraint was not enforced: $sql" >&2
        exit 1
    fi
done
test "$before" = "$(fingerprint)"
echo "PASS: populated additive News migration, repeatability, account preservation and DB constraints"
