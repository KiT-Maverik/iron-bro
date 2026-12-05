#!/usr/bin/env bash
# Exercise additive migration against a populated, real pre-threshold Drizzle schema.
# This script is CI-only; it NEVER targets the production database.
set -euo pipefail

if [[ "${CI:-}" != "true" || "${GITHUB_ACTIONS:-}" != "true" ]]; then
  echo "Refusing to run upgrade smoke outside disposable GitHub Actions CI" >&2
  exit 1
fi
: "${GITHUB_BASE_REF:?Missing baseline branch name}"
: "${GITHUB_WORKSPACE:?Missing GitHub checkout path}"
# Only allow the two known PR paths: the threshold foundation child targeting
# the integration branch, or the integration PR itself targeting develop.
# Never run against an arbitrary branch, even with CI environment variables.
case "${GITHUB_BASE_REF}:${GITHUB_HEAD_REF:-}" in
  "integration/issue-121-premium-thresholds:feature/121-thresholds-foundation" | \\
  "develop:integration/issue-121-premium-thresholds") ;;
  *) echo "Unexpected PR base/head for threshold upgrade smoke" >&2; exit 1 ;;
esac
upgrade_url='postgres://postgres:postgres@localhost:5432/iron_bro_threshold_upgrade'
export PGPASSWORD=postgres
createdb -h localhost -U postgres iron_bro_threshold_upgrade

legacy_dir="$(mktemp -d)"
cleanup() { git worktree remove --force "$legacy_dir" 2>/dev/null || true; }
trap cleanup EXIT
git fetch --no-tags origin "$GITHUB_BASE_REF"
git worktree add --detach "$legacy_dir" "origin/$GITHUB_BASE_REF"
pushd "$legacy_dir"
npm ci --no-audit --no-fund
DATABASE_URL="$upgrade_url" npm run -w @iron-bro/db db:push -- --force
psql "$upgrade_url" -v ON_ERROR_STOP=1 -f shared/db/scripts/installSignalIndexAllocation.sql
psql "$upgrade_url" -v ON_ERROR_STOP=1 -f shared/db/scripts/verifyDatabaseReady.sql
psql "$upgrade_url" -v ON_ERROR_STOP=1 <<'SQL'
INSERT INTO users(auth_issuer, auth_subject) VALUES
('migration-smoke', 'preserve-owner-one'), ('migration-smoke', 'preserve-owner-two');
INSERT INTO review_profiles(user_id, name)
SELECT id, 'pre-existing-profile' FROM users WHERE auth_subject = 'preserve-owner-one';
SQL
popd

test "$(psql "$upgrade_url" -tAc "SELECT count(*) FROM users WHERE auth_issuer='migration-smoke'")" = "2"
test "$(psql "$upgrade_url" -tAc "SELECT count(*) FROM review_profiles WHERE name='pre-existing-profile'")" = "1"
psql "$upgrade_url" -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateThresholdPolicies.sql

# Prove old data persists and new schema passes canonical checks and startup readiness.
test "$(psql "$upgrade_url" -tAc "SELECT count(*) FROM users WHERE auth_issuer='migration-smoke'")" = "2"
test "$(psql "$upgrade_url" -tAc "SELECT count(*) FROM review_profiles WHERE name='pre-existing-profile'")" = "1"
DATABASE_URL="$upgrade_url" npm run -w @iron-bro/db db:verify
DATABASE_URL="$upgrade_url" npm exec -- tsx backend/server/scripts/verifyThresholdMigration.cli.ts
echo "Passed: populated pre-threshold database upgraded without loss and verified against new backend"
