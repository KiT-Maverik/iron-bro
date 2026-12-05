#!/usr/bin/env bash
# CI-only populated pre-137 -> frozen review forward-upgrade smoke, never user data.
set -euo pipefail
if [[ "${GITHUB_ACTIONS:-}" != true || "${CI:-}" != true ||
      "${GITHUB_BASE_REF:-}" != 'integration/iron-bro-2-professional-network' ||
      "${GITHUB_HEAD_REF:-}" != 'feature/iron-bro-2-e-frozen-review-snapshot' ]]; then
  echo "Refusing frozen migration smoke outside its disposable PR CI" >&2
  exit 1
fi
export PGPASSWORD=postgres
upgrade_url='postgres://postgres:postgres@localhost:5432/iron_bro_frozen_upgrade'
fresh_url='postgres://postgres:postgres@localhost:5432/iron_bro_frozen_fresh'
createdb -h localhost -U postgres iron_bro_frozen_upgrade
createdb -h localhost -U postgres iron_bro_frozen_fresh
legacy_dir="$(mktemp -d)"
cleanup() { git worktree remove --force "$legacy_dir" 2>/dev/null || true; }
trap cleanup EXIT
git fetch --no-tags origin "$GITHUB_BASE_REF"
git worktree add --detach "$legacy_dir" "origin/$GITHUB_BASE_REF"
(
  cd "$legacy_dir"
  npm ci --no-audit --no-fund
  DATABASE_URL="$upgrade_url" npm run -w @iron-bro/db db:push -- --force
  psql "$upgrade_url" -v ON_ERROR_STOP=1 -f shared/db/scripts/installSignalIndexAllocation.sql
  psql "$upgrade_url" -v ON_ERROR_STOP=1 -f shared/db/scripts/installReporterAttributionPrivacy.sql
  psql "$upgrade_url" -v ON_ERROR_STOP=1 -f shared/db/scripts/verifyDatabaseReady.sql
)
psql "$upgrade_url" -X -v ON_ERROR_STOP=1 <<'SQL'
INSERT INTO users (auth_issuer, auth_subject)
VALUES ('frozen-migration-smoke', 'legacy-owner'), ('frozen-migration-smoke', 'other-owner');
INSERT INTO review_profiles (user_id, name)
SELECT id, 'legacy-profile' FROM users WHERE auth_subject = 'legacy-owner';
INSERT INTO review_sessions (user_id, name, created_tier, status, visibility)
SELECT id, 'preserved-legacy-review', 'premium', 'open', 'private'
FROM users WHERE auth_subject = 'legacy-owner';
INSERT INTO signal_deliveries (
  user_id, review_session_id, idempotency_key, issuance_fingerprint, is_premium
)
SELECT u.id, r.id, gen_random_uuid(), repeat('a', 64), true
FROM users u JOIN review_sessions r ON r.user_id = u.id
WHERE u.auth_subject = 'legacy-owner' AND r.name = 'preserved-legacy-review';
SQL
test "$(psql "$upgrade_url" -XAtc "SELECT count(*) FROM signal_deliveries WHERE is_premium = true")" = 1
psql "$upgrade_url" -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateFrozenReviewSelection.sql
test "$(psql "$upgrade_url" -XAtc "SELECT count(*) FROM users WHERE auth_issuer='frozen-migration-smoke'")" = 2
test "$(psql "$upgrade_url" -XAtc "SELECT count(*) FROM review_profiles WHERE name='legacy-profile'")" = 1
test "$(psql "$upgrade_url" -XAtc "SELECT count(*) FROM signal_deliveries WHERE is_premium = true AND is_reported = false")" = 1
test "$(psql "$upgrade_url" -XAtc "SELECT count(*) FROM review_sessions WHERE name='preserved-legacy-review' AND status='open' AND selection_snapshot IS NULL AND creation_key IS NULL AND batch_size=10 AND selection_count=0 AND next_position=0")" = 1
test "$(psql "$upgrade_url" -XAtc "SELECT count(*) FROM review_session_signals")" = 0
DATABASE_URL="$upgrade_url" npm run -w @iron-bro/db db:verify
DATABASE_URL="$fresh_url" npm run -w @iron-bro/db db:push -- --force
psql "$fresh_url" -v ON_ERROR_STOP=1 -f shared/db/scripts/installSignalIndexAllocation.sql
psql "$fresh_url" -v ON_ERROR_STOP=1 -f shared/db/scripts/installReporterAttributionPrivacy.sql
DATABASE_URL="$fresh_url" npm run -w @iron-bro/db db:verify

# PostgreSQL-normalized column, CHECK/FK and index parity (not text file ordering).
schema_inventory() {
  psql "$1" -XAt -v ON_ERROR_STOP=1 <<'SQL'
SELECT 'column|' || table_name || '|' || column_name || '|' || data_type || '|' ||
       is_nullable || '|' || COALESCE(column_default, '')
FROM information_schema.columns
WHERE table_schema='public' AND table_name IN ('review_sessions', 'review_session_signals')
ORDER BY table_name, column_name;
SELECT 'constraint|' || t.relname || '|' || c.conname || '|' || pg_get_constraintdef(c.oid)
FROM pg_constraint c
JOIN pg_class t ON t.oid = c.conrelid
JOIN pg_namespace n ON n.oid = t.relnamespace
WHERE n.nspname='public' AND t.relname IN ('review_sessions','review_session_signals')
ORDER BY t.relname, c.conname;
SELECT 'index|' || tablename || '|' || indexname || '|' || indexdef
FROM pg_indexes
WHERE schemaname='public' AND tablename IN ('review_sessions','review_session_signals')
ORDER BY tablename, indexname;
SQL
}
diff -u <(schema_inventory "$fresh_url") <(schema_inventory "$upgrade_url")
echo 'Passed: populated pre-#137 data preserved; forward and fresh schemas match'
