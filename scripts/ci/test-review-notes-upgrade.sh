#!/usr/bin/env bash
# Run a forward-only privacy migration against a populated, disposable PostgreSQL database.
# Intentionally refuses local or production execution.
set -euo pipefail

if [[ "${CI:-}" != "true" || "${GITHUB_ACTIONS:-}" != "true" ||
      "${GITHUB_BASE_REF:-}" != "integration/privacy-network-redesign" ||
      "${GITHUB_HEAD_REF:-}" != "task/privacy-network-02-report-minimization" ]]; then
    echo "Refusing privacy migration smoke outside the dedicated GitHub Actions PR" >&2
    exit 1
fi
: "${GITHUB_WORKSPACE:?Expected a checked-out disposable CI repository}"

upgrade_url='postgresql://postgres:postgres@localhost:5432/iron_bro_review_notes_upgrade'
export PGPASSWORD=postgres
createdb -h localhost -U postgres iron_bro_review_notes_upgrade

base_dir="$(mktemp -d)"
cleanup() { git worktree remove --force "$base_dir" >/dev/null 2>&1 || true; }
trap cleanup EXIT
git fetch --no-tags origin "$GITHUB_BASE_REF"
git worktree add --detach "$base_dir" "origin/$GITHUB_BASE_REF"

# Build and populate the PRE-migration schema, rather than pushing the new
# Drizzle schema over a database that already contains private review text.
pushd "$base_dir" >/dev/null
npm ci --no-audit --no-fund
DATABASE_URL="$upgrade_url" npm run -w @iron-bro/db db:init:fresh
psql "$upgrade_url" -v ON_ERROR_STOP=1 <<'SQL'
INSERT INTO users (auth_issuer, auth_subject)
VALUES ('review-notes-upgrade', 'owner');
INSERT INTO signals
  (slug, name, summary, source, category, areas,
   problem, consequences, detection, recommendations, exceptions)
VALUES
  ('review-notes-upgrade', 'Review notes upgrade', 'Privacy upgrade regression fixture',
   'human', 'SEC', ARRAY['backend']::signal_area[],
   'Testing upgrade', 'Testing consequences', 'Testing detection',
   'Testing recommendations', 'Testing exception');
INSERT INTO review_sessions (user_id, name)
SELECT id, 'Upgrade fixture' FROM users
WHERE auth_issuer = 'review-notes-upgrade';
INSERT INTO signal_deliveries
  (user_id, review_session_id, idempotency_key, issuance_fingerprint, project_context)
SELECT u.id, r.id, gen_random_uuid(), repeat('a', 64),
  '{"languages":["typescript"],"frameworks":[],"runtimes":[],"ecosystems":[],"tools":[],"agentEnvironments":[]}'::jsonb
FROM users u JOIN review_sessions r ON r.user_id=u.id
WHERE u.auth_issuer='review-notes-upgrade';
INSERT INTO review_checks
  (signal_delivery_id, signal_id, check_status, finding, user_verdict,
   fix_status, user_note, signal_feedback, signal_feedback_note, checked_at, reported_at)
SELECT d.id, s.id, 'checked', 'not-found', 'skipped',
       'skipped', 'historical private owner note', 'not-evaluated',
       'historical private signal feedback explanation', now(), now()
FROM signal_deliveries d
JOIN users u ON u.id=d.user_id
CROSS JOIN signals s
WHERE u.auth_issuer='review-notes-upgrade'
  AND s.slug='review-notes-upgrade';
INSERT INTO signal_statistics (signal_id, parameter, value, count)
SELECT s.id, v.parameter, v.value, v.count
FROM signals s CROSS JOIN (VALUES
  ('delivery', 'served', 1::bigint),
  ('checkStatus', 'checked', 1::bigint),
  ('signalFeedback', 'not-evaluated', 1::bigint),
  ('userNote', 'provided', 1::bigint)
) v(parameter, value, count)
WHERE s.slug='review-notes-upgrade';
INSERT INTO review_session_statistics (review_session_id, parameter, value, count)
SELECT r.id, v.parameter, v.value, v.count
FROM review_sessions r
JOIN users u ON u.id=r.user_id
CROSS JOIN (VALUES
  ('delivery', 'issued', 1::bigint),
  ('uniqueSignals', 'issued', 1::bigint),
  ('checkStatus', 'checked', 1::bigint),
  ('signalFeedback', 'not-evaluated', 1::bigint),
  ('userNote', 'provided', 1::bigint)
) v(parameter, value, count)
WHERE u.auth_issuer='review-notes-upgrade';
SQL
popd >/dev/null

test "$(psql "$upgrade_url" -tAc "SELECT count(*) FROM review_checks WHERE user_note IS NOT NULL AND signal_feedback_note IS NOT NULL")" = "1"
test "$(psql "$upgrade_url" -tAc "SELECT count(*) FROM signal_statistics WHERE parameter='userNote'")" = "1"

# A dependent view must prevent a partial upgrade. Once it is removed, the
# same migration must succeed; the transaction must roll back all earlier DDL.
psql "$upgrade_url" -v ON_ERROR_STOP=1 -c   'CREATE VIEW review_notes_upgrade_blocker AS SELECT user_note FROM review_checks' >/dev/null
if psql "$upgrade_url" -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateReviewNotesRemoval.sql >/dev/null 2>&1; then
    echo "Migration unexpectedly succeeded with a dependent legacy view" >&2
    exit 1
fi
test "$(psql "$upgrade_url" -tAc "SELECT count(*) FROM information_schema.columns WHERE table_name='review_checks' AND column_name IN ('user_note','signal_feedback_note')")" = "2"
test "$(psql "$upgrade_url" -tAc "SELECT count(*) FROM signal_statistics WHERE parameter='userNote'")" = "1"
psql "$upgrade_url" -v ON_ERROR_STOP=1 -c 'DROP VIEW review_notes_upgrade_blocker' >/dev/null

psql "$upgrade_url" -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateReviewNotesRemoval.sql
test "$(psql "$upgrade_url" -tAc "SELECT count(*) FROM information_schema.columns WHERE table_name='review_checks' AND column_name IN ('user_note','signal_feedback_note')")" = "0"
test "$(psql "$upgrade_url" -tAc "SELECT count(*) FROM signal_statistics WHERE parameter='userNote'")" = "0"
test "$(psql "$upgrade_url" -tAc "SELECT count(*) FROM review_session_statistics WHERE parameter='userNote'")" = "0"
test "$(psql "$upgrade_url" -tAc "SELECT count(*) FROM review_checks WHERE signal_feedback='not-evaluated' AND finding='not-found' AND user_verdict='skipped'")" = "1"
test "$(psql "$upgrade_url" -tAc "SELECT count(*) FROM signal_statistics WHERE parameter='signalFeedback' AND value='not-evaluated' AND count=1")" = "1"
test "$(psql "$upgrade_url" -tAc "SELECT count(*) FROM review_session_statistics WHERE parameter='uniqueSignals' AND value='issued' AND count=1")" = "1"
test "$(psql "$upgrade_url" -tAc "SELECT count(*) FROM review_session_statistics WHERE parameter='signalFeedback' AND value='not-evaluated' AND count=1")" = "1"

# Reapplication must fail closed, without recreating retired columns/buckets.
if psql "$upgrade_url" -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateReviewNotesRemoval.sql >/dev/null 2>&1; then
    echo "Migration unexpectedly succeeded on reapplication" >&2
    exit 1
fi
DATABASE_URL="$upgrade_url" npm run -w @iron-bro/db db:verify
echo "Passed: populated review notes removed, structured rows preserved, rollback and reapplication guarded"
