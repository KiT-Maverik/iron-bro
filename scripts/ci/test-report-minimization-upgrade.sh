#!/usr/bin/env bash
# Forward-only upgrade smoke against a disposable, populated PostgreSQL database.
set -euo pipefail
if [[ "$CI" != "true" || "$GITHUB_ACTIONS" != "true" ||
      "$GITHUB_BASE_REF" != "integration/iron-bro-2-professional-network" ||
      "$GITHUB_HEAD_REF" != "feature/iron-bro-2-a-report-data-minimization" ]]; then
  echo "Refusing report migration smoke outside its disposable GitHub Actions PR" >&2
  exit 1
fi
: "$GITHUB_WORKSPACE"
upgrade_url='postgres://postgres:postgres@localhost:5432/iron_bro_report_minimization_upgrade'
export PGPASSWORD=postgres
createdb -h localhost -U postgres iron_bro_report_minimization_upgrade
legacy_dir="$(mktemp -d)"
cleanup() { git worktree remove --force "$legacy_dir" 2>/dev/null || true; }
trap cleanup EXIT
git fetch --no-tags origin "$GITHUB_BASE_REF"
git worktree add --detach "$legacy_dir" "origin/$GITHUB_BASE_REF"
pushd "$legacy_dir"
npm ci --no-audit --no-fund
DATABASE_URL="$upgrade_url" npm run -w @iron-bro/db db:push -- --force
psql "$upgrade_url" -v ON_ERROR_STOP=1 -f shared/db/scripts/installSignalIndexAllocation.sql
psql "$upgrade_url" -v ON_ERROR_STOP=1 -f shared/db/scripts/installReporterAttributionPrivacy.sql
psql "$upgrade_url" -v ON_ERROR_STOP=1 <<'SQL'
INSERT INTO users (auth_issuer, auth_subject) VALUES
  ('report-minimization-upgrade', 'complete'),
  ('report-minimization-upgrade', 'pending'),
  ('report-minimization-upgrade', 'partial-context');

INSERT INTO signals
  (slug, name, summary, source, category, areas, problem,
   consequences, detection, remediation, exceptions)
VALUES
  ('report-minimization-upgrade', 'Upgrade signal', 'Review check migration',
   'human', 'SEC', ARRAY['backend']::signal_area[],
   'Upgrade problem', 'Upgrade consequences', 'Upgrade detection',
   'Upgrade remediation', 'Upgrade exception');

INSERT INTO signal_deliveries
  (user_id, idempotency_key, issuance_fingerprint, company, project_context)
SELECT id, gen_random_uuid(), repeat('a', 64), 'Old Company',
  '{"languages":["typescript"],"frameworks":"withheld","runtimes":[],"ecosystems":[],"tools":[],"agentEnvironments":"withheld"}'::jsonb
FROM users WHERE auth_issuer = 'report-minimization-upgrade' AND auth_subject = 'complete';

INSERT INTO signal_deliveries
  (user_id, idempotency_key, issuance_fingerprint, company, project_context)
SELECT id, gen_random_uuid(), repeat('b', 64), 'Another Company',
  '{"languages":"withheld","frameworks":"withheld","runtimes":"withheld","ecosystems":"withheld","tools":"withheld","agentEnvironments":"withheld"}'::jsonb
FROM users WHERE auth_issuer = 'report-minimization-upgrade' AND auth_subject = 'pending';

INSERT INTO signal_deliveries
  (user_id, idempotency_key, issuance_fingerprint, company, project_context)
SELECT id, gen_random_uuid(), repeat('c', 64), NULL,
  '{"languages":["typescript"]}'::jsonb
FROM users WHERE auth_issuer = 'report-minimization-upgrade' AND auth_subject = 'partial-context';

INSERT INTO review_checks
  (signal_delivery_id, signal_id, check_status, finding, user_verdict, fix_status,
   user_note, signal_feedback, checked_at, reported_at)
SELECT d.id, s.id,
  CASE u.auth_subject WHEN 'complete' THEN 'checked'
    WHEN 'pending' THEN 'served' ELSE 'skipped' END,
  CASE u.auth_subject WHEN 'complete' THEN 'not-found'
    WHEN 'pending' THEN NULL ELSE 'skipped' END,
  CASE u.auth_subject WHEN 'complete' THEN 'withheld'
    WHEN 'pending' THEN NULL ELSE 'skipped' END,
  CASE u.auth_subject WHEN 'complete' THEN 'withheld'
    WHEN 'pending' THEN NULL ELSE 'skipped' END,
  CASE u.auth_subject WHEN 'complete' THEN 'withheld'
    WHEN 'pending' THEN NULL ELSE 'skipped' END,
  CASE WHEN u.auth_subject = 'pending' THEN NULL ELSE 'not-evaluated' END,
  CASE WHEN u.auth_subject = 'complete' THEN now() ELSE NULL END,
  CASE WHEN u.auth_subject = 'pending' THEN NULL ELSE now() END
FROM signal_deliveries d
JOIN users u ON u.id = d.user_id
CROSS JOIN signals s
WHERE u.auth_issuer = 'report-minimization-upgrade'
  AND s.slug = 'report-minimization-upgrade';
SQL
test "$(psql "$upgrade_url" -tAc "SELECT count(*) FROM signal_deliveries WHERE company = 'Old Company'")" = "1"
test "$(psql "$upgrade_url" -tAc "SELECT count(*) FROM review_checks WHERE user_note = 'skipped'")" = "1"
popd

psql "$upgrade_url" -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateReportDataMinimization.sql
test "$(psql "$upgrade_url" -tAc "SELECT count(*) FROM pg_attribute WHERE attrelid = 'signal_deliveries'::regclass AND attname='company' AND attnum>0 AND NOT attisdropped")" = "0"
test "$(psql "$upgrade_url" -tAc "SELECT count(*) FROM signal_deliveries d JOIN users u ON u.id=d.user_id WHERE u.auth_issuer='report-minimization-upgrade'")" = "3"
test "$(psql "$upgrade_url" -tAc "SELECT is_reported FROM signal_deliveries d JOIN users u ON u.id=d.user_id WHERE u.auth_subject='complete' AND u.auth_issuer='report-minimization-upgrade'")" = "t"
test "$(psql "$upgrade_url" -tAc "SELECT is_reported FROM signal_deliveries d JOIN users u ON u.id=d.user_id WHERE u.auth_subject='pending' AND u.auth_issuer='report-minimization-upgrade'")" = "f"
test "$(psql "$upgrade_url" -tAc "SELECT is_reported FROM signal_deliveries d JOIN users u ON u.id=d.user_id WHERE u.auth_subject='partial-context' AND u.auth_issuer='report-minimization-upgrade'")" = "f"
test "$(psql "$upgrade_url" -tAc "SELECT count(*) FROM review_checks WHERE user_note IN ('skipped','withheld')")" = "2"

# New absent-note outcomes are allowed; historic placeholder outcomes remain unchanged.
psql "$upgrade_url" -v ON_ERROR_STOP=1 <<'SQL'
UPDATE review_checks
SET check_status='withheld', finding='withheld', user_verdict='withheld',
    fix_status='withheld', user_note=NULL, signal_feedback='withheld',
    reported_at=now()
WHERE signal_delivery_id IN (
    SELECT d.id FROM signal_deliveries d
    JOIN users u ON u.id=d.user_id
    WHERE u.auth_issuer='report-minimization-upgrade' AND u.auth_subject='pending'
);
SQL
test "$(psql "$upgrade_url" -tAc "SELECT count(*) FROM review_checks WHERE check_status='withheld' AND user_note IS NULL")" = "1"
if psql "$upgrade_url" -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateReportDataMinimization.sql >/dev/null 2>&1; then
  echo "Report minimization migration unexpectedly reapplied" >&2
  exit 1
fi
DATABASE_URL="$upgrade_url" npm run -w @iron-bro/db db:verify
echo "Passed: company values purged; populated report history and completion preserved"
