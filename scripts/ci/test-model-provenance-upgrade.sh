#!/usr/bin/env bash
# Disposable, populated base-schema -> #136 migration test. Never touch production.
set -euo pipefail
if [[ "${CI:-}" != true || "${GITHUB_ACTIONS:-}" != true ||
      "${GITHUB_BASE_REF:-}" != 'integration/iron-bro-2-professional-network' ||
      "${GITHUB_HEAD_REF:-}" != 'feature/iron-bro-2-d-model-context-taxonomy' ]]; then
  echo 'Refusing model-provenance smoke outside its disposable GitHub Actions PR' >&2
  exit 1
fi
export PGPASSWORD=postgres
upgrade_url='postgres://postgres:postgres@localhost:5432/iron_bro_model_provenance_upgrade'
createdb -h localhost -U postgres iron_bro_model_provenance_upgrade
legacy_dir="$(mktemp -d)"
cleanup() { git worktree remove --force "$legacy_dir" 2>/dev/null || true; }
trap cleanup EXIT
git fetch --no-tags origin "$GITHUB_BASE_REF"
git worktree add --detach "$legacy_dir" "origin/$GITHUB_BASE_REF"

# Populate an actual predecessor schema before migration, not the new Drizzle model.
(
  cd "$legacy_dir"
  npm ci --no-audit --no-fund
  DATABASE_URL="$upgrade_url" npm run -w @iron-bro/db db:push -- --force
  psql "$upgrade_url" -v ON_ERROR_STOP=1 -f shared/db/scripts/installSignalIndexAllocation.sql
  psql "$upgrade_url" -v ON_ERROR_STOP=1 -f shared/db/scripts/installReporterAttributionPrivacy.sql
  psql "$upgrade_url" -v ON_ERROR_STOP=1 -f shared/db/scripts/installReviewAssignmentGuards.sql
  DATABASE_URL="$upgrade_url" npm run -w @iron-bro/db db:verify
)

psql "$upgrade_url" -v ON_ERROR_STOP=1 <<'SQL'
INSERT INTO users (auth_issuer, auth_subject)
VALUES ('model-provenance-upgrade-test', 'review-owner');
INSERT INTO signals
  (slug, name, summary, source, category, areas, problem,
   consequences, detection, remediation, exceptions)
VALUES
  ('model-provenance-upgrade-test', 'Legacy check', 'Legacy review retained',
   'human', 'CDQ', ARRAY['backend']::signal_area[],
   'Check legacy', 'Consequence', 'Detection', 'Remediation', 'Exception');
INSERT INTO signal_deliveries
  (user_id, idempotency_key, issuance_fingerprint, project_context)
SELECT id, gen_random_uuid(), repeat('a',64),
  '{"languages":["typescript"],"frameworks":[],"runtimes":[],"ecosystems":[],"tools":[],"agentEnvironments":[]}'::jsonb
FROM users WHERE auth_subject='review-owner' AND auth_issuer='model-provenance-upgrade-test';
INSERT INTO review_checks
  (signal_delivery_id, signal_id, check_status, finding, user_verdict,
   fix_status, signal_feedback, checked_at, reported_at)
SELECT d.id, s.id, 'checked', 'not-found', 'skipped',
       'skipped', 'not-evaluated', now(), now()
FROM signal_deliveries d CROSS JOIN signals s
WHERE s.slug='model-provenance-upgrade-test';
SQL
test "$(psql "$upgrade_url" -XAtc "SELECT count(*) FROM review_checks WHERE check_status='checked' AND finding='not-found'")" = 1

psql "$upgrade_url" -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateCheckModelProvenance.sql
test "$(psql "$upgrade_url" -XAtc "SELECT count(*) FROM review_checks WHERE check_status='checked' AND finding='not-found' AND model_provenance IS NULL")" = 1
test "$(psql "$upgrade_url" -XAtc "SELECT count(*) FROM technology_aliases")" = 0

# Explicit human alias approval, without mutating historical checks.
approval_file="$(mktemp)"
cat > "$approval_file" <<'JSON'
{
  "approvals": [
    {
      "facet": "frameworks",
      "rawValue": "React.js",
      "canonicalValue": "react",
      "rationale": "Human-verified public framework alias"
    }
  ]
}
JSON
DATABASE_URL="$upgrade_url" npx tsx shared/db/scripts/inspectTechnologyTaxonomy.cli.ts "--approve=$approval_file"
rm -f "$approval_file"
test "$(psql "$upgrade_url" -XAtc "SELECT count(*) FROM technology_aliases WHERE facet='frameworks' AND canonical_value='react'")" = 1
test "$(psql "$upgrade_url" -XAtc "SELECT count(*) FROM review_checks WHERE model_provenance IS NULL AND check_status='checked'")" = 1
DATABASE_URL="$upgrade_url" npm run -w @iron-bro/db db:verify
if psql "$upgrade_url" -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateCheckModelProvenance.sql >/dev/null 2>&1; then
  echo 'Forward-only model-provenance migration unexpectedly reapplied' >&2
  exit 1
fi
echo 'Passed: populated review history retained, unknown model stays NULL, aliases require manual approval'
