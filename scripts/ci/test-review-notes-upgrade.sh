#!/usr/bin/env bash
# CI-only populated pre-migration schema verification; NEVER target production.
set -euo pipefail
if [[ "${CI:-}" != 'true' || "${GITHUB_ACTIONS:-}" != 'true' ||
      "${GITHUB_BASE_REF:-}" != 'integration/privacy-network-redesign' ||
      "${GITHUB_HEAD_REF:-}" != 'task/privacy-network-02-report-minimization' ]]; then
  echo 'Refusing note removal smoke outside the isolated privacy PR CI' >&2
  exit 1
fi
export PGPASSWORD=postgres
upgrade_url='postgres://postgres:postgres@localhost:5432/iron_bro_notes_upgrade'
createdb -h localhost -U postgres iron_bro_notes_upgrade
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
  psql "$upgrade_url" -v ON_ERROR_STOP=1 -f shared/db/scripts/installReviewAssignmentGuards.sql
  psql "$upgrade_url" -v ON_ERROR_STOP=1 -f shared/db/scripts/installSourceAffiliations.sql
)
psql "$upgrade_url" -X -v ON_ERROR_STOP=1 <<'SQL'
INSERT INTO users (auth_issuer, auth_subject)
VALUES ('privacy-notes-smoke', 'owner');
INSERT INTO review_sessions (user_id, name, created_tier, status, visibility)
SELECT id, 'privacy-notes-review', 'premium', 'open', 'private'
FROM users WHERE auth_issuer = 'privacy-notes-smoke';
INSERT INTO signals
  (slug, name, summary, source, category, areas, problem, consequences,
   detection, recommendations, exceptions)
VALUES
  ('privacy-note-checked', 'Checked', 'Fixture checked', 'human', 'SEC',
   ARRAY['backend']::signal_area[], 'Problem', 'Consequences', 'Detection', 'Recommendation', 'Exception'),
  ('privacy-note-historic', 'Historic', 'Fixture historic', 'human', 'SEC',
   ARRAY['backend']::signal_area[], 'Problem', 'Consequences', 'Detection', 'Recommendation', 'Exception'),
  ('privacy-note-served', 'Pending', 'Fixture pending', 'human', 'SEC',
   ARRAY['backend']::signal_area[], 'Problem', 'Consequences', 'Detection', 'Recommendation', 'Exception');
INSERT INTO signal_deliveries
  (user_id, review_session_id, idempotency_key, issuance_fingerprint, is_premium, project_context)
SELECT u.id, r.id, gen_random_uuid(), repeat('a', 64), true,
       '{"languages":["typescript"],"frameworks":[],"runtimes":[],"ecosystems":[],"tools":[],"agentEnvironments":"withheld"}'::jsonb
FROM users u JOIN review_sessions r ON r.user_id = u.id
WHERE u.auth_issuer = 'privacy-notes-smoke';
INSERT INTO review_checks
  (signal_delivery_id, signal_id, check_status, finding, user_verdict,
   agent_suggested_verdict, fix_status, user_note, signal_feedback,
   signal_feedback_note, human_validation, model_provenance, checked_at, reported_at)
SELECT d.id, s.id,
  CASE WHEN s.slug = 'privacy-note-served' THEN 'served' ELSE 'checked' END,
  CASE s.slug WHEN 'privacy-note-checked' THEN 'suspected'
              WHEN 'privacy-note-historic' THEN 'not-found' ELSE NULL END,
  CASE s.slug WHEN 'privacy-note-checked' THEN 'fix-now'
              WHEN 'privacy-note-historic' THEN 'withheld' ELSE NULL END,
  CASE WHEN s.slug = 'privacy-note-checked' THEN 'fix-now' ELSE NULL END,
  CASE s.slug WHEN 'privacy-note-checked' THEN 'fixed'
              WHEN 'privacy-note-historic' THEN 'withheld' ELSE NULL END,
  CASE s.slug WHEN 'privacy-note-checked' THEN 'Private owner explanation'
              WHEN 'privacy-note-historic' THEN 'skipped' ELSE NULL END,
  CASE WHEN s.slug = 'privacy-note-checked' THEN 'ok' ELSE NULL END,
  CASE WHEN s.slug = 'privacy-note-checked' THEN 'Private signal commentary' ELSE NULL END,
  CASE WHEN s.slug = 'privacy-note-checked' THEN 'validated' ELSE NULL END,
  CASE WHEN s.slug = 'privacy-note-checked' THEN '{"codeOrigin":"ai"}'::jsonb ELSE NULL END,
  CASE WHEN s.slug = 'privacy-note-served' THEN NULL ELSE now() END,
  CASE WHEN s.slug = 'privacy-note-served' THEN NULL ELSE now() END
FROM signal_deliveries d CROSS JOIN signals s
WHERE s.slug LIKE 'privacy-note-%';
INSERT INTO signal_statistics (signal_id, parameter, value, count)
SELECT id, 'delivery', 'served', 1 FROM signals WHERE slug LIKE 'privacy-note-%';
INSERT INTO signal_statistics (signal_id, parameter, value, count)
SELECT id, 'userNote',
  CASE WHEN slug = 'privacy-note-historic' THEN 'skipped' ELSE 'provided' END, 1
FROM signals WHERE slug IN ('privacy-note-checked', 'privacy-note-historic');
INSERT INTO signal_statistics (signal_id, parameter, value, count)
SELECT id, 'signalFeedback', 'ok', 1
FROM signals WHERE slug = 'privacy-note-checked';
INSERT INTO review_session_statistics (review_session_id, parameter, value, count)
SELECT id, 'delivery', 'issued', 1 FROM review_sessions WHERE name = 'privacy-notes-review';
INSERT INTO review_session_statistics (review_session_id, parameter, value, count)
SELECT id, 'userNote', 'provided', 1 FROM review_sessions WHERE name = 'privacy-notes-review';
INSERT INTO review_session_statistics (review_session_id, parameter, value, count)
SELECT id, 'checkStatus', 'served', 1 FROM review_sessions WHERE name = 'privacy-notes-review';
INSERT INTO threshold_policies (user_id)
SELECT id FROM users WHERE auth_issuer = 'privacy-notes-smoke';
INSERT INTO threshold_rules (policy_user_id, position, kind, parameter, value, unit, operator, threshold)
SELECT id, 0, 'statistic', 'userNote', 'provided', 'count', 'gte', 1
FROM users WHERE auth_issuer = 'privacy-notes-smoke';
INSERT INTO threshold_rules (policy_user_id, position, kind, parameter, value, unit, operator, threshold)
SELECT id, 1, 'statistic', 'signalFeedback', 'ok', 'count', 'gte', 1
FROM users WHERE auth_issuer = 'privacy-notes-smoke';
SQL
test "$(psql "$upgrade_url" -XAtc "SELECT count(*) FROM review_checks WHERE user_note IS NOT NULL")" = 2
test "$(psql "$upgrade_url" -XAtc "SELECT count(*) FROM signal_statistics WHERE parameter='userNote'")" = 2
test "$(psql "$upgrade_url" -XAtc "SELECT count(*) FROM threshold_rules WHERE parameter='userNote'")" = 1
# Exact non-note key/value/count snapshots, including historical NULL feedback.
checksum() {
  psql "$upgrade_url" -XAtc "
    SELECT md5(COALESCE(string_agg(row_key, E'\\n' ORDER BY row_key), ''))
    FROM (
      SELECT 'signal:' || signal_id::text || ':' || parameter || ':' || value || ':' || count::text AS row_key
      FROM signal_statistics WHERE parameter <> 'userNote'
      UNION ALL
      SELECT 'review:' || review_session_id::text || ':' || parameter || ':' || value || ':' || count::text
      FROM review_session_statistics WHERE parameter <> 'userNote'
    ) a"
}
before="$(checksum)"
# Deliberate dependency failure proves the transaction rolls back, preserving notes and stats.
psql "$upgrade_url" -X -v ON_ERROR_STOP=1 -c 'CREATE VIEW privacy_note_dependency AS SELECT user_note FROM review_checks'
if psql "$upgrade_url" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateReviewNotesRemoval.sql >/dev/null 2>&1; then
  echo 'Dependency-blocked migration unexpectedly succeeded' >&2
  exit 1
fi
test "$(psql "$upgrade_url" -XAtc "SELECT count(*) FROM review_checks WHERE user_note IS NOT NULL")" = 2
test "$(checksum)" = "$before"
psql "$upgrade_url" -X -v ON_ERROR_STOP=1 -c 'DROP VIEW privacy_note_dependency'
psql "$upgrade_url" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateReviewNotesRemoval.sql
test "$(psql "$upgrade_url" -XAtc "SELECT count(*) FROM information_schema.columns WHERE table_name='review_checks' AND column_name IN ('user_note','signal_feedback_note')")" = 0
test "$(psql "$upgrade_url" -XAtc "SELECT count(*) FROM signal_statistics WHERE parameter='userNote'")" = 0
test "$(psql "$upgrade_url" -XAtc "SELECT count(*) FROM review_session_statistics WHERE parameter='userNote'")" = 0
test "$(psql "$upgrade_url" -XAtc "SELECT count(*) FROM threshold_rules WHERE parameter='userNote'")" = 0
test "$(psql "$upgrade_url" -XAtc "SELECT count(*) FROM threshold_rules WHERE parameter='signalFeedback' AND value='ok' AND position=1")" = 1
test "$(psql "$upgrade_url" -XAtc "SELECT revision FROM threshold_policies")" = 1
test "$(psql "$upgrade_url" -XAtc "SELECT count(*) FROM review_checks")" = 3
test "$(psql "$upgrade_url" -XAtc "SELECT count(*) FROM review_checks WHERE signal_feedback IS NULL")" = 2
test "$(psql "$upgrade_url" -XAtc "SELECT count(*) FROM review_checks WHERE agent_suggested_verdict='fix-now' AND human_validation='validated' AND model_provenance->>'codeOrigin'='ai'")" = 1
test "$(checksum)" = "$before"
if psql "$upgrade_url" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateReviewNotesRemoval.sql >/dev/null 2>&1; then
  echo 'Note migration unexpectedly applied twice' >&2
  exit 1
fi
test "$(checksum)" = "$before"
DATABASE_URL="$upgrade_url" npm run -w @iron-bro/db db:verify
echo 'Passed: populated note purge, structured stats, historic NULL feedback, rollback and idempotent refusal'
