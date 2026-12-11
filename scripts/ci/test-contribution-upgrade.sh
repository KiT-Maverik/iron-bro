#!/usr/bin/env bash
# Exercise forward-only contribution migration on a populated, disposable legacy database.
# NEVER point this script at production or a persistent local database.
set -euo pipefail
if [[ "${CI:-}" != "true" || "${GITHUB_ACTIONS:-}" != "true" ]]; then
  echo "Refusing contribution migration smoke outside disposable GitHub Actions CI" >&2
  exit 1
fi
if [[ "${GITHUB_BASE_REF:-}" != "integration/iron-bro-2-professional-network" ||
      "${GITHUB_HEAD_REF:-}" != "feature/iron-bro-2-c-contribution-entitlement-policy" ]]; then
  echo "Unexpected PR base/head for contribution upgrade smoke" >&2
  exit 1
fi
: "${GITHUB_WORKSPACE:?Missing GitHub checkout path}"
upgrade_url='postgres://postgres:postgres@localhost:5432/iron_bro_contribution_upgrade'
export PGPASSWORD=postgres
createdb -h localhost -U postgres iron_bro_contribution_upgrade
legacy_dir="$(mktemp -d)"
cleanup() { git worktree remove --force "$legacy_dir" 2>/dev/null || true; }
trap cleanup EXIT
git fetch --no-tags origin "$GITHUB_BASE_REF"
git worktree add --detach "$legacy_dir" "origin/$GITHUB_BASE_REF"
pushd "$legacy_dir"
npm ci --no-audit --no-fund
DATABASE_URL="$upgrade_url" npm run -w @iron-bro/db db:push -- --force
psql "$upgrade_url" -v ON_ERROR_STOP=1 -f shared/db/scripts/installSignalIndexAllocation.sql
psql "$upgrade_url" -v ON_ERROR_STOP=1 <<'SQL'
INSERT INTO users(auth_issuer, auth_subject) VALUES
('contribution-migration-smoke', 'keep-this-user'),
('contribution-migration-smoke', 'keep-this-other-user');
INSERT INTO review_profiles(user_id, name)
SELECT id, 'pre-existing-contribution-smoke-profile'
FROM users WHERE auth_subject='keep-this-user';
SQL
popd

# Legacy baseline has no contribution restriction table yet.
test "$(psql "$upgrade_url" -tAc "SELECT to_regclass('contribution_restrictions') IS NULL")" = "t"
psql "$upgrade_url" -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateContributionRestrictions.sql
test "$(psql "$upgrade_url" -tAc "SELECT COUNT(*) FROM users WHERE auth_issuer='contribution-migration-smoke'")" = "2"
test "$(psql "$upgrade_url" -tAc "SELECT COUNT(*) FROM review_profiles WHERE name='pre-existing-contribution-smoke-profile'")" = "1"
test "$(psql "$upgrade_url" -tAc "SELECT COUNT(*) FROM contribution_restrictions")" = "0"

psql "$upgrade_url" -v ON_ERROR_STOP=1 <<'SQL'
INSERT INTO contribution_restrictions(user_id, expires_at)
SELECT id, now() + INTERVAL '24 hours'
FROM users WHERE auth_subject = 'keep-this-user';
SQL
test "$(psql "$upgrade_url" -tAc "SELECT COUNT(*) FROM contribution_restrictions cr JOIN users u ON u.id=cr.user_id WHERE u.auth_subject='keep-this-user' AND cr.expires_at > now()")" = "1"
# A rerun must fail loudly rather than quietly changing any existing record.
if psql "$upgrade_url" -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateContributionRestrictions.sql >/dev/null 2>&1; then
  echo "Contribution migration unexpectedly permitted a second application" >&2
  exit 1
fi
test "$(psql "$upgrade_url" -tAc "SELECT COUNT(*) FROM contribution_restrictions")" = "1"
DATABASE_URL="$upgrade_url" npm run -w @iron-bro/db db:verify
echo "Passed: forward-only contribution migration preserved populated pre-upgrade DB"
