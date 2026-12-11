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
    (SELECT jsonb_agg(to_jsonb(t) ORDER BY id)::text FROM users t) || '|' ||
    (SELECT jsonb_agg(to_jsonb(t) ORDER BY id)::text FROM meatbags t) || '|' ||
    (SELECT jsonb_agg(to_jsonb(t) ORDER BY user_id)::text FROM ironbros t)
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
test "$(psql "$database_url" -XAtc "SELECT last_seen_news_id FROM meatbags")" = "0"
test "$(psql "$database_url" -XAtc "SELECT last_consumed_news_id FROM ironbros")" = "0"
psql "$database_url" -X -v ON_ERROR_STOP=1 <<'SQL'
INSERT INTO news (title, description) VALUES ('Available now', 'News migration fixture');
SQL
test "$(psql "$database_url" -XAtc "SELECT count(*) FROM news")" = "1"
for sql in \
    "INSERT INTO news (title, description) VALUES (repeat('t', 121), 'ok')" \
    "INSERT INTO news (title, description) VALUES ('ok', repeat('d', 501))" \
    "INSERT INTO news (title, description) VALUES ('  ', 'ok')" \
    "UPDATE meatbags SET last_seen_news_id = -1" \
    "UPDATE ironbros SET last_consumed_news_id = -1"; do
    if psql "$database_url" -X -v ON_ERROR_STOP=1 -c "$sql" >/dev/null 2>&1; then
        echo "News constraint was not enforced: $sql" >&2
        exit 1
    fi
done
test "$before" = "$(fingerprint)"
echo "PASS: populated additive News migration, repeatability, account preservation and DB constraints"
