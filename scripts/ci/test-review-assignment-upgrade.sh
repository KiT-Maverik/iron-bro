#!/usr/bin/env bash
# Regression: additive upgrade after #137 on an existing populated throwaway DB.
set -euo pipefail
if [[ "${CI:-}" != "true" || "${GITHUB_ACTIONS:-}" != "true" ||
      "${GITHUB_BASE_REF:-}" != "integration/iron-bro-2-professional-network" ||
      "${GITHUB_HEAD_REF:-}" != "feature/iron-bro-2-l-distributed-review-assignments" ]]; then
  echo "Refusing assignment migration smoke outside expected disposable CI" >&2
  exit 1
fi
url='postgres://postgres:postgres@localhost:5432/iron_bro_assignment_upgrade'
export PGPASSWORD=postgres
createdb -h localhost -U postgres iron_bro_assignment_upgrade
baseline="$(mktemp -d)"
cleanup() { git worktree remove --force "$baseline" 2>/dev/null || true; }
trap cleanup EXIT
git fetch --no-tags origin "$GITHUB_BASE_REF"
git worktree add --detach "$baseline" "origin/$GITHUB_BASE_REF"
pushd "$baseline"
npm ci --no-audit --no-fund
DATABASE_URL="$url" npm run -w @iron-bro/db db:push -- --force
psql "$url" -v ON_ERROR_STOP=1 -f shared/db/scripts/installSignalIndexAllocation.sql
psql "$url" -v ON_ERROR_STOP=1 -f shared/db/scripts/installReporterAttributionPrivacy.sql
psql "$url" -v ON_ERROR_STOP=1 <<'SQL'
INSERT INTO users(auth_issuer, auth_subject) VALUES ('assignment-upgrade-smoke', 'durable-owner');
INSERT INTO review_sessions(user_id, batch_size)
SELECT id, 20 FROM users WHERE auth_subject='durable-owner';
INSERT INTO signal_deliveries(user_id, review_session_id, idempotency_key, issuance_fingerprint, is_reported, reported_at)
SELECT u.id, r.id, gen_random_uuid(), repeat('0', 64), true, now()
FROM users u JOIN review_sessions r ON r.user_id=u.id
WHERE u.auth_subject='durable-owner';
SQL
popd
test "$(psql "$url" -tAc 'SELECT count(*) FROM signal_deliveries')" = 1
test "$(psql "$url" -tAc "SELECT to_regclass('review_agent_assignments') IS NULL")" = 't'
psql "$url" -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateReviewAgentAssignments.sql
test "$(psql "$url" -tAc 'SELECT count(*) FROM signal_deliveries WHERE agent_assignment_id IS NULL')" = 1
test "$(psql "$url" -tAc 'SELECT count(*) FROM review_sessions WHERE batch_size=20')" = 1
if psql "$url" -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateReviewAgentAssignments.sql >/dev/null 2>&1; then
  echo "Second migration run unexpectedly succeeded" >&2; exit 1
fi
DATABASE_URL="$url" npm run -w @iron-bro/db db:verify
echo 'Passed populated DB upgrade preserving legacy deliveries'
