#!/usr/bin/env bash
# Verify an additive reporter identity upgrade against a populated PRE-#134 schema.
# This is CI-ONLY and targets an explicitly named disposable local PostgreSQL DB.
set -euo pipefail

if [[ "${CI:-}" != "true" || "${GITHUB_ACTIONS:-}" != "true" ]]; then
  echo "Refusing reporter migration smoke outside disposable GitHub Actions CI" >&2
  exit 1
fi
: "${GITHUB_BASE_REF:?Missing PR base branch}"
: "${GITHUB_HEAD_REF:?Missing PR head branch}"
: "${GITHUB_WORKSPACE:?Missing GitHub checkout}"
case "${GITHUB_BASE_REF}:${GITHUB_HEAD_REF}" in
  "integration/iron-bro-2-professional-network:feature/iron-bro-2-b-reporter-pseudonymous-identity" | "develop:integration/iron-bro-2-professional-network") ;;
  *) echo "Unexpected PR branch pair for reporter identity migration smoke" >&2; exit 1 ;;
esac
upgrade_url='postgres://postgres:postgres@localhost:5432/iron_bro_reporter_identity_upgrade'
export PGPASSWORD=postgres
createdb -h localhost -U postgres iron_bro_reporter_identity_upgrade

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
INSERT INTO users(auth_issuer, auth_subject)
VALUES ('reporter-upgrade-smoke', 'owner-with-credited-signal');
INSERT INTO reporter_profiles(user_id, first_name, last_name, linkedin_id, show_on_leaderboard)
SELECT id, 'Ada', 'Lovelace', 'ada-lovelace', true
FROM users WHERE auth_issuer = 'reporter-upgrade-smoke';
INSERT INTO signals(slug, name, summary, source, category, areas,
  problem, consequences, detection, remediation, exceptions, reporter, reporter_user_id)
SELECT 'reporter-upgrade-smoke', 'Credited legacy signal', 'Preserved across schema upgrade',
  'human', 'SEC', ARRAY['backend']::signal_area[],
  'Legacy issue', 'Legacy consequences', 'Inspect source', 'Use remediation', 'Legitimate exception',
  '{"firstName":"Ada","lastName":"Lovelace","linkedinId":"ada-lovelace"}'::jsonb, id
FROM users WHERE auth_issuer = 'reporter-upgrade-smoke';
SQL
popd

legacy_public_id="$(psql "$upgrade_url" -tAc "SELECT public_id FROM reporter_profiles WHERE linkedin_id='ada-lovelace'")"
[[ -n "$legacy_public_id" ]]
test "$(psql "$upgrade_url" -tAc "SELECT count(*) FROM signals WHERE slug='reporter-upgrade-smoke'")" = "1"

psql "$upgrade_url" -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateReporterIdentity.sql
# Idempotency: replaying an additive upgrade does not change names/credits.
psql "$upgrade_url" -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateReporterIdentity.sql

test "$(psql "$upgrade_url" -tAc "SELECT count(*) FROM reporter_profiles
  WHERE public_id='$legacy_public_id' AND first_name='Ada' AND last_name='Lovelace'
    AND linkedin_id='ada-lovelace' AND show_on_leaderboard
    AND personal_identity_consent_at IS NULL
    AND identity_type='meatbag'
    AND display_name ~ '^Meatbag-[a-p]{8}$'")" = "1"
test "$(psql "$upgrade_url" -tAc "SELECT count(*) FROM signals s
  JOIN reporter_profiles p ON p.user_id=s.reporter_user_id
  WHERE s.slug='reporter-upgrade-smoke' AND p.public_id='$legacy_public_id'
    AND s.reporter->>'firstName'='Ada'")" = "1"

# Unlinking a credited profile MUST scrub historic PII before the FK is nulled.
psql "$upgrade_url" -v ON_ERROR_STOP=1 <<'SQL'
DELETE FROM reporter_profiles WHERE linkedin_id='ada-lovelace';
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM signals WHERE slug='reporter-upgrade-smoke'
          AND (reporter IS NOT NULL OR reporter_user_id IS NOT NULL)
    ) THEN
        RAISE EXCEPTION 'Reporter PII reappeared after profile deletion';
    END IF;
END
$$;
SQL
DATABASE_URL="$upgrade_url" npm run -w @iron-bro/db db:verify
psql "$upgrade_url" -v ON_ERROR_STOP=1 -f shared/db/scripts/verifyDatabaseReady.sql
echo "Passed: populated legacy identity and credited signal survived pseudonymous upgrade"
