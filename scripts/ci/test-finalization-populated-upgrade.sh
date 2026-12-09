#!/usr/bin/env bash
# CI-only pre-v2 -> v2 populated forward-upgrade acceptance, NEVER production.
set -euo pipefail

# Only GitHub's own disposable CI PostgreSQL service is permitted. This
# permanent release gate must also work on #132 and on develop/master pushes:
# the child PR's head branch name is NOT an authorization boundary.
if [[ "${CI:-}" != "true" || "${GITHUB_ACTIONS:-}" != "true" ||
      -z "${GITHUB_WORKSPACE:-}" ]]; then
    echo "Refusing populated upgrade outside disposable GitHub Actions" >&2
    exit 1
fi
case "${GITHUB_EVENT_NAME:-}:${GITHUB_BASE_REF:-}:${GITHUB_REF_NAME:-}" in
    pull_request:integration/iron-bro-2-professional-network:* | \
    pull_request:integration/privacy-network-redesign:* | \
    pull_request:develop:* | \
    pull_request:master:* | \
    push::develop | \
    push::master) ;;
    *) echo "Refusing unexpected branch/event for populated upgrade" >&2; exit 1 ;;
esac

# Immutable known develop commit immediately before the Iron Bro 2.0 PR.
legacy_ref=78f88b8c9768c681fe5b3a4f22a909bccb91dfca
database_name=iron_bro_finalization_upgrade
upgrade_url="postgres://postgres:postgres@localhost:5432/$database_name"
export PGPASSWORD=postgres
createdb -h localhost -U postgres "$database_name"
legacy_dir="$(mktemp -d)"
cleanup() {
    git worktree remove --force "$legacy_dir" 2>/dev/null || true
    rmdir "$legacy_dir" 2>/dev/null || true
}
trap cleanup EXIT
git cat-file -e "$legacy_ref^{commit}"
git worktree add --detach "$legacy_dir" "$legacy_ref"

(
    cd "$legacy_dir"
    npm ci --no-audit --no-fund
    DATABASE_URL="$upgrade_url" npm run -w @iron-bro/db db:push -- --force
    psql "$upgrade_url" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/installSignalIndexAllocation.sql
    psql "$upgrade_url" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/verifyDatabaseReady.sql
)

# Seed sensitive/historical compatibility data ONLY into the throwaway pre-v2 DB.
psql "$upgrade_url" -X -v ON_ERROR_STOP=1 <<'SQL'
INSERT INTO users (auth_issuer, auth_subject) VALUES
    ('finalization-pre-v2', 'paid-historic-owner'),
    ('finalization-pre-v2', 'other-historic-owner');
INSERT INTO subscriptions (user_id, provider, provider_subscription_id, status, current_period_end)
SELECT id, 'historic-fixture', 'historic-subscription', 'active', now() + interval '12 days'
FROM users WHERE auth_subject = 'paid-historic-owner';
INSERT INTO review_profiles (user_id, name)
SELECT id, 'historic-saved-review-filter' FROM users WHERE auth_subject = 'paid-historic-owner';
INSERT INTO reporter_profiles (user_id, first_name, last_name, linkedin_id, show_on_leaderboard)
SELECT id, 'Historical', 'Reporter', 'historic-reporter-fixture', true
FROM users WHERE auth_subject = 'paid-historic-owner';
INSERT INTO signals (
    slug, name, summary, source, category, areas,
    problem, consequences, detection, remediation, exceptions, reporter
) VALUES (
    'pre-v2-forward-upgrade-fixture', 'Pre-v2 preserved signal',
    'Fixture for non-destructive forward migration', 'human', 'CDQ',
    ARRAY['backend']::signal_area[], 'Existing issue', 'Historical impact',
    'Historical detection', 'Historical remediation', 'Historical exception', NULL
);
INSERT INTO review_sessions (user_id, name, created_tier, status, visibility)
SELECT id, 'historic-paid-open-review', 'premium', 'open', 'private'
FROM users WHERE auth_subject = 'paid-historic-owner';
INSERT INTO signal_deliveries (
    user_id, review_session_id, idempotency_key, issuance_fingerprint,
    is_premium, is_reported, reported_at, company, project_context
)
SELECT u.id, r.id, gen_random_uuid(), repeat('a',64),
       true, true, now(), 'Historic company name (purged by v2)',
       '{"languages":[],"frameworks":[],"runtimes":[],"ecosystems":[],"tools":[],"agentEnvironments":[]}'::jsonb
FROM users u JOIN review_sessions r ON r.user_id=u.id
WHERE u.auth_subject='paid-historic-owner';
-- A second, unreported historical STANDALONE Free batch must remain
-- reportable after a private synthetic session is created.
INSERT INTO signal_deliveries (
    user_id, review_session_id, idempotency_key, issuance_fingerprint,
    is_premium, is_reported, project_context
)
SELECT id, NULL, gen_random_uuid(), repeat('b',64), false, false, '{}'::jsonb
FROM users WHERE auth_subject='other-historic-owner';
INSERT INTO review_checks (signal_delivery_id, signal_id, check_status)
SELECT d.id, s.id, 'served'
FROM signal_deliveries d CROSS JOIN signals s
WHERE d.review_session_id IS NULL AND s.slug='pre-v2-forward-upgrade-fixture';

INSERT INTO review_checks (
    signal_delivery_id, signal_id, check_status, finding, user_verdict,
    fix_status, user_note, signal_feedback, reported_at
)
SELECT d.id, s.id, 'skipped', 'skipped', 'skipped', 'skipped',
       'skipped', 'not-evaluated', now()
FROM signal_deliveries d CROSS JOIN signals s
WHERE d.review_session_id IS NOT NULL AND s.slug='pre-v2-forward-upgrade-fixture';
INSERT INTO signal_statistics (signal_id, parameter, value, count)
SELECT id, 'delivery', 'served', 2 FROM signals WHERE slug='pre-v2-forward-upgrade-fixture';
INSERT INTO signal_statistics (signal_id, parameter, value, count)
SELECT id, 'checkStatus', 'skipped', 1 FROM signals WHERE slug='pre-v2-forward-upgrade-fixture';
SQL

# The historical schema MUST contain the legacy company column before upgrading.
test "$(psql "$upgrade_url" -XAtc "SELECT count(*) FROM information_schema.columns WHERE table_name='signal_deliveries' AND column_name='company'")" = "1"
test "$(psql "$upgrade_url" -XAtc "SELECT count(*) FROM signal_deliveries WHERE is_premium AND is_reported")" = "1"
test "$(psql "$upgrade_url" -XAtc "SELECT count(*) FROM signal_deliveries WHERE review_session_id IS NULL")" = "1"

# Apply explicit forward-only migrations in their dependency order. No db:push
# against the POPULATED database: it can silently drop production data.
for migration in \
    migrateReportDataMinimization.sql \
    migrateContributionRestrictions.sql \
    migrateCheckModelProvenance.sql \
    migrateFrozenReviewSelection.sql \
    migrateReviewAgentAssignments.sql \
    migrateReviewLifecycleIntents.sql \
    migrateSignalSetType.sql \
    migrateSources.sql \
    migrateAgentIdentity.sql \
    migrateIronbroSafeguardPolicies.sql \
    migrateSignalPublicationProposals.sql \
    migratePlatformFeedback.sql \
    migrateAgentVerdictConsensus.sql \
    migrateReviewNotesRemoval.sql; do
    psql "$upgrade_url" -X -v ON_ERROR_STOP=1 -f "shared/db/scripts/$migration"
done

# A deterministic preflight failure must roll back before any owner-key ledger
# or synthetic session is persisted. Repair only the test-injected collision,
# then reapply the exact same forward-only script.
psql "$upgrade_url" -X -v ON_ERROR_STOP=1 <<'SQL'
INSERT INTO review_sessions (id, user_id, created_tier, status, visibility)
SELECT id, user_id, 'free', 'open', 'private'
FROM signal_deliveries WHERE review_session_id IS NULL;
SQL
if psql "$upgrade_url" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateDeliverySessionOwnership.sql >/dev/null 2>&1; then
    echo "Owner migration ignored a synthetic-session UUID collision" >&2
    exit 1
fi
test "$(psql "$upgrade_url" -XAtc "SELECT count(*) FROM signal_deliveries WHERE review_session_id IS NULL")" = 1
test "$(psql "$upgrade_url" -XAtc "SELECT to_regclass('signal_delivery_owner_keys') IS NULL")" = t
test "$(psql "$upgrade_url" -XAtc "SELECT count(*) FROM information_schema.columns WHERE table_name='signal_deliveries' AND column_name='user_id'")" = 1
psql "$upgrade_url" -X -v ON_ERROR_STOP=1 -c "
  DELETE FROM review_sessions WHERE id IN (
    SELECT id FROM signal_deliveries WHERE review_session_id IS NULL
  )
"
psql "$upgrade_url" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateDeliverySessionOwnership.sql

# Rerunning a forward-only migration must refuse and leave history intact.
if psql "$upgrade_url" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateDeliverySessionOwnership.sql >/dev/null 2>&1; then
    echo "Delivery ownership migration unexpectedly allowed a second application" >&2
    exit 1
fi

# Respect #237's order: finish the owner-ledger migration (including the
# deliberately tested failed preflight) before removing the legacy identity.
# The privacy EXPAND and CONTRACT stages are distinct and ordered; never run
# Drizzle push against historical records or erase historical ownership.
for migration in \
    migrateRemoveReporterProfilesExpand.sql \
    migrateRemoveReporterProfilesContract.sql; do
    psql "$upgrade_url" -X -v ON_ERROR_STOP=1 -f "shared/db/scripts/$migration"
done

# Merged #238's defaults are implicit: no safeguard rows are materialized
# for existing agent identities until a verified owner explicitly changes one.
test "$(psql "$upgrade_url" -XAtc 'SELECT count(*) FROM ironbro_safeguard_policies')" = 0

# Install current source affiliation and assignment guards after migrations.
psql "$upgrade_url" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/installSourceAffiliations.sql

# Published snapshot requires the canonical recommendations column; the
# legacy pre-v2 fixture still has remediation. Migrate before revision backfill.
psql "$upgrade_url" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateSignalRecommendations.sql

# Backfill published revision 1 after source links and all legacy shape conversions.
psql "$upgrade_url" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateSignalRevisions.sql
psql "$upgrade_url" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateSignalComments.sql

# Timestamp migration is explicitly UTC across local midnight and DST.
psql "$upgrade_url" -X -v ON_ERROR_STOP=1 <<'SQL'
UPDATE review_checks SET served_at='2026-03-29 00:15:00+02'::timestamptz
WHERE check_status='served';
UPDATE review_checks SET
    served_at='2026-10-25 00:15:00+03'::timestamptz,
    reported_at='2026-10-25 01:45:00+03'::timestamptz
WHERE check_status='skipped';
SQL
psql "$upgrade_url" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateReviewAnonymization.sql
test "$(psql "$upgrade_url" -XAtc "SELECT count(*) FROM review_checks WHERE check_status='served' AND served_on='2026-03-28'")" = 1
test "$(psql "$upgrade_url" -XAtc "SELECT count(*) FROM review_checks WHERE check_status='skipped' AND served_on='2026-10-24' AND reported_on='2026-10-24'")" = 1
test "$(psql "$upgrade_url" -XAtc "SELECT count(*) FROM information_schema.columns WHERE table_name='review_checks' AND column_name IN ('served_at','checked_at','reported_at')")" = 0

# Strict canonical readiness and persisted data invariants after the upgrade.
psql "$upgrade_url" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/verifyDatabaseReady.sql
DATABASE_URL="$upgrade_url" npm run -w @iron-bro/db db:verify
DATABASE_URL="$upgrade_url" npm exec -- tsx backend/server/scripts/verifyDbStartup.ts
psql "$upgrade_url" -X -v ON_ERROR_STOP=1 <<'SQL'
DO $verify$
BEGIN
    IF (SELECT count(*) FROM users WHERE auth_issuer='finalization-pre-v2') <> 2
       OR (SELECT count(*) FROM ironbros i JOIN users u ON u.id=i.user_id WHERE u.auth_issuer='finalization-pre-v2') <> 2
       OR (SELECT count(*) FROM subscriptions WHERE provider_subscription_id='historic-subscription') <> 1
       OR (SELECT count(*) FROM review_profiles WHERE name='historic-saved-review-filter') <> 1
       OR to_regclass('reporter_profiles') IS NOT NULL
       OR (SELECT count(*) FROM information_schema.columns
            WHERE table_name='platform_feedback' AND column_name='reporter_profile_user_id') <> 0
       OR (SELECT count(*) FROM pg_constraint
            WHERE conname IN ('signals_reporter_null', 'signal_proposals_reporter_null')
              AND convalidated) <> 2
       OR (SELECT count(*) FROM review_sessions WHERE name='historic-paid-open-review'
            AND status='open' AND selection_snapshot IS NULL AND created_tier='premium') <> 1
       OR (SELECT count(*) FROM signal_deliveries WHERE is_premium AND is_reported
            AND agent_assignment_id IS NULL) <> 1
       OR (SELECT count(*) FROM signal_deliveries WHERE review_session_id IS NULL) <> 0
       OR (SELECT count(*) FROM review_sessions r JOIN signal_deliveries d ON d.review_session_id=r.id
            WHERE r.user_id=(SELECT id FROM users WHERE auth_subject='other-historic-owner')
              AND r.selection_snapshot IS NULL AND r.visibility='private'
              AND r.status='open' AND d.is_premium=false AND d.is_reported=false) <> 1
       OR (SELECT count(*) FROM information_schema.columns
            WHERE table_name='review_checks' AND column_name IN ('user_note','signal_feedback_note')) <> 0
       OR (SELECT count(*) FROM signal_statistics WHERE parameter='userNote') <> 0
       OR (SELECT count(*) FROM review_session_statistics WHERE parameter='userNote') <> 0
       OR (SELECT count(*) FROM signal_delivery_owner_keys) <> 2
       OR (SELECT count(*) FROM signal_delivery_owner_keys WHERE is_pending_free) <> 1
       OR (SELECT count(*) FROM review_sessions WHERE is_synthetic_legacy = true) <> 1
       OR (SELECT count(*) FROM review_checks WHERE signal_feedback IS NULL) <> 1
       OR (SELECT count(*) FROM signal_delivery_owner_keys k
            LEFT JOIN signal_deliveries d ON d.id=k.signal_delivery_id
            LEFT JOIN review_sessions r ON r.id=d.review_session_id
            WHERE d.id IS NULL OR r.id IS NULL OR k.user_id<>r.user_id) <> 0
       OR (SELECT count(*) FROM review_session_statistics s
            JOIN signal_deliveries d ON d.review_session_id=s.review_session_id
            WHERE d.is_premium=false AND d.is_reported=false
              AND s.parameter='checkStatus' AND s.value='served' AND s.count=1) <> 1
       OR (SELECT count(*) FROM review_checks WHERE check_status='skipped'
            AND signal_feedback='not-evaluated') <> 1
       OR (SELECT count(*) FROM review_checks WHERE check_status='served') <> 1
       OR (SELECT count(*) FROM signal_statistics WHERE count=2 AND parameter='delivery'
            AND signal_id=(SELECT id FROM signals WHERE slug='pre-v2-forward-upgrade-fixture')) <> 1
       OR (SELECT count(*) FROM signal_statistics WHERE count=1 AND parameter='checkStatus'
            AND signal_id=(SELECT id FROM signals WHERE slug='pre-v2-forward-upgrade-fixture')) <> 1
       OR (SELECT count(*) FROM information_schema.columns
            WHERE table_name='signal_deliveries' AND column_name='company') <> 0
       OR (SELECT count(*) FROM signals s JOIN signal_revisions r
             ON r.id = s.published_revision_id WHERE s.slug='pre-v2-forward-upgrade-fixture'
             AND r.revision_number=1) <> 1
       OR (SELECT count(*) FROM review_checks WHERE signal_revision_id IS NULL) <> 2
       OR (SELECT count(*) FROM contribution_restrictions) <> 0
       OR (SELECT count(*) FROM review_agent_assignments) <> 0
    THEN
        RAISE EXCEPTION 'Pre-v2 fixture changed unexpectedly during forward upgrade';
    END IF;
END
$verify$;
SQL
echo "PASS: populated pre-v2 upgrade retained session ownership, owner ledger, account history and statistics; removed reporter PII and note fields"
