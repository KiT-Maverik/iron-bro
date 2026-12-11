import { createDatabaseClient } from '@iron-bro/db/restricted';

import { config } from '../config.js';

export const postgres = createDatabaseClient({
    connectionString: config.databaseUrl,
    pool: { max: 10, statement_timeout: 5000, connectionTimeoutMillis: 5000 },
});

export const db = postgres.db;

/**
 * Startup safety gate. The Drizzle table definition alone cannot allocate
 * signals.index: fresh databases MUST have both enabled triggers installed.
 * Refuse to serve HTTP/MCP requests when the database is only half initialized.
 */
export async function verifyDatabaseConnection() {
    await postgres.checkConnection();
    const { rows } = await postgres.pool.query<{
        counters: boolean;
        allocate: boolean;
        immutable: boolean;
        setTypeColumn: boolean;
        setTypeCheck: boolean;
        thresholdPolicies: boolean;
        thresholdRules: boolean;
        identityTableRemoved: boolean;
        retiredReporterColumnsRemoved: boolean;
        reviewContractReady: boolean;
        agentCreditFks: boolean;
        noLegacyIdentityColumns: boolean;
        signalRevisionsReady: boolean;
        registrationDrafts: boolean;
        meatbagAuthReady: boolean;
        ownerUnique: boolean;
        reviewProfileSchemaReady: boolean;
    }>(`
        SELECT
            to_regclass('signal_category_counters') IS NOT NULL AS counters,
            EXISTS (
                SELECT 1 FROM pg_trigger t
                WHERE t.tgrelid = to_regclass('signals')
                  AND t.tgname = 'signals_allocate_index_before_insert'
                  AND t.tgfoid = to_regprocedure('signals_allocate_index()')
                  AND t.tgenabled IN ('O', 'A')
                  AND NOT t.tgisinternal
            ) AS allocate,
            EXISTS (
                SELECT 1 FROM pg_trigger t
                WHERE t.tgrelid = to_regclass('signals')
                  AND t.tgname = 'signals_immutable_address_before_update'
                  AND t.tgfoid = to_regprocedure('signals_prevent_address_change()')
                  AND t.tgenabled IN ('O', 'A')
                  AND NOT t.tgisinternal
            ) AS immutable,
            EXISTS (
                SELECT 1 FROM pg_attribute a
                WHERE a.attrelid = to_regclass('signal_sets')
                  AND a.attname = 'type'
                  AND a.attnum > 0 AND NOT a.attisdropped AND a.attnotnull
            ) AS "setTypeColumn",
            EXISTS (
                SELECT 1 FROM pg_constraint c
                WHERE c.conrelid = to_regclass('signal_sets')
                  AND c.conname = 'signal_sets_type_valid'
                  AND c.contype = 'c' AND c.convalidated
            ) AS "setTypeCheck",
            (
                to_regclass('review_profiles') IS NOT NULL
                AND to_regclass('review_profile_sets') IS NOT NULL
                AND NOT EXISTS (
                    SELECT 1 FROM pg_attribute
                    WHERE attrelid = to_regclass('review_profiles')
                      AND attname = 'config' AND attnum > 0 AND NOT attisdropped
                )
                AND (SELECT count(*) = 9 FROM pg_attribute
                     WHERE attrelid = to_regclass('review_profiles')
                       AND attname IN ('categories','areas','architecture_styles','languages',
                           'frameworks','runtimes','ecosystems','tools','agent_environments')
                       AND attnum > 0 AND NOT attisdropped AND attnotnull
                       AND attndims = 1)
                AND EXISTS (
                    SELECT 1 FROM pg_attribute
                    WHERE attrelid = to_regclass('review_profiles') AND attname = 'categories'
                      AND atttypid = to_regtype('signal_primary_category[]') AND attnotnull
                )
                AND EXISTS (
                    SELECT 1 FROM pg_attribute
                    WHERE attrelid = to_regclass('review_profiles') AND attname = 'areas'
                      AND atttypid = to_regtype('signal_area[]') AND attnotnull
                )
                AND (SELECT count(*) = 2 FROM pg_attribute
                     WHERE attrelid = to_regclass('review_profiles')
                       AND attname IN ('default_mode','default_batch_size')
                       AND attnum > 0 AND NOT attisdropped)
                AND (SELECT count(*) = 3 FROM pg_constraint
                     WHERE conrelid = to_regclass('review_profile_sets')
                       AND conname IN ('review_profile_sets_one_target',
                           'review_profile_sets_owner_profile_fk',
                           'review_profile_sets_owner_private_fk')
                       AND convalidated)
                AND (SELECT count(*) = 2 FROM pg_index
                     WHERE indexrelid IN (to_regclass('review_profile_sets_public_uq'),
                         to_regclass('review_profile_sets_private_uq'))
                       AND indisunique AND indisvalid AND indisready)
                AND EXISTS (SELECT 1 FROM pg_trigger
                    WHERE tgrelid = to_regclass('review_profiles')
                      AND tgname = 'review_profiles_validate_facets_before_write'
                      AND tgenabled IN ('O', 'A') AND NOT tgisinternal)
            ) AS "reviewProfileSchemaReady",
            to_regclass('threshold_policies') IS NOT NULL AS "thresholdPolicies",
            to_regclass('threshold_rules') IS NOT NULL AS "thresholdRules",
            (
                to_regclass('signal_revisions') IS NOT NULL
                AND to_regclass('signal_revision_check_counts') IS NOT NULL
                AND EXISTS (SELECT 1 FROM pg_attribute a
                    WHERE a.attrelid = to_regclass('signals')
                      AND a.attname = 'published_revision_id' AND NOT a.attisdropped)
                AND EXISTS (SELECT 1 FROM pg_constraint c
                    WHERE c.conrelid = to_regclass('signals')
                      AND c.conname = 'signals_published_revision_fk' AND c.convalidated)
                AND (SELECT count(*) = 4 FROM pg_trigger tr
                    WHERE (tr.tgrelid, tr.tgname) IN (
                        (to_regclass('signals'), 'signals_publish_revision_after_write'),
                        (to_regclass('signal_revisions'), 'signal_revisions_immutable_before_write'),
                        (to_regclass('signal_sources'), 'signal_sources_publish_revision_after_write'),
                        (to_regclass('sources'), 'sources_publish_revision_after_write')
                    )
                    AND tr.tgenabled <> 'D' AND NOT tr.tgisinternal)
            ) AS "signalRevisionsReady",
            (to_regclass('registration_drafts') IS NOT NULL AND
             to_regclass('registration_used_x_posts') IS NOT NULL AND
             to_regclass('registration_funnel_daily') IS NOT NULL AND
             to_regclass('registration_actions') IS NOT NULL) AS "registrationDrafts",
            (to_regclass('meatbag_passwords') IS NOT NULL AND
             to_regclass('meatbag_sessions') IS NOT NULL AND
             to_regclass('meatbag_login_otps') IS NOT NULL AND
             to_regclass('meatbag_auth_rates') IS NOT NULL AND
             to_regclass('agent_web_sessions') IS NOT NULL AND
             to_regclass('meatbag_auth_mail_outbox') IS NOT NULL AND
             to_regclass('account_key_actions') IS NOT NULL) AS "meatbagAuthReady",
            EXISTS (
                SELECT 1 FROM pg_index i
                JOIN pg_class t ON t.oid = i.indrelid
                WHERE t.relname = 'ironbros'
                  AND i.indexrelid = to_regclass('ironbros_owner_meatbag_uq')
                  AND i.indisunique AND i.indisvalid AND i.indisready
            ) AS "ownerUnique",
            to_regclass('reporter_profiles') IS NULL AS "identityTableRemoved",
            NOT EXISTS (
                SELECT 1 FROM pg_attribute a JOIN pg_class t ON t.oid = a.attrelid
                WHERE t.relname IN ('signals', 'signal_proposals')
                  AND a.attname = 'reporter' AND a.attnum > 0 AND NOT a.attisdropped
            ) AS "retiredReporterColumnsRemoved",
            (
                NOT EXISTS (SELECT 1 FROM pg_attribute a WHERE a.attrelid=to_regclass('review_sessions')
                    AND a.attname='is_synthetic_legacy' AND a.attnum>0 AND NOT a.attisdropped)
                AND EXISTS (SELECT 1 FROM pg_attribute a WHERE a.attrelid=to_regclass('review_sessions')
                    AND a.attname='selection_snapshot' AND a.attnotnull AND a.attnum>0 AND NOT a.attisdropped)
                AND EXISTS (SELECT 1 FROM pg_attribute a WHERE a.attrelid=to_regclass('review_checks')
                    AND a.attname='signal_revision_id' AND a.attnotnull AND a.attnum>0 AND NOT a.attisdropped)
                AND EXISTS (SELECT 1 FROM pg_attribute a WHERE a.attrelid=to_regclass('anonymous_review_checks')
                    AND a.attname='signal_revision_id' AND a.attnotnull AND a.attnum>0 AND NOT a.attisdropped)
            ) AS "reviewContractReady",
            (SELECT count(DISTINCT t.relname) = 3 FROM pg_constraint c
              JOIN pg_class t ON t.oid = c.conrelid
              WHERE t.relname IN ('signals', 'signal_proposals', 'signal_publication_proposals')
                AND c.contype='f' AND c.convalidated
                AND c.confrelid=to_regclass('ironbros')) AS "agentCreditFks",
            NOT EXISTS (
                SELECT 1 FROM pg_attribute a JOIN pg_class t ON t.oid=a.attrelid
                WHERE a.attnum>0 AND NOT a.attisdropped
                  AND ((t.relname='platform_feedback' AND a.attname='reporter_profile_user_id')
                    OR (t.relname='signal_publication_proposals' AND a.attname='reporter_profile_user_id'))
            ) AS "noLegacyIdentityColumns"
    `);
    const state = rows[0];
    if (!state?.counters || !state.allocate || !state.immutable) {
        throw new Error(
            'Incomplete signal schema: the category counter and both signal index triggers must be installed. ' +
                'Apply the fresh Drizzle baseline followed by shared/db/scripts/installSignalIndexAllocation.sql ' +
                'before starting the backend.',
        );
    }
    if (!state.registrationDrafts || !state.meatbagAuthReady || !state.ownerUnique) {
        throw new Error(
            'Canonical registration, owner sessions, account-key receipts and 1:1 ownership constraints missing. ' +
                'Apply migrateRegistrationDrafts.sql, migrateMeatbagAuth.sql, migrateAccountKeys.sql and ' +
                'migrateIronbroOwnership.sql after migrateAgentIdentity.sql before serving HTTP/MCP.',
        );
    }
    if (!state.signalRevisionsReady) {
        throw new Error(
            'Signal publication revisions are not installed; apply shared/db/scripts/migrateSignalRevisions.sql before deployment',
        );
    }
    if (
        !state.identityTableRemoved ||
        !state.retiredReporterColumnsRemoved ||
        !state.agentCreditFks ||
        !state.noLegacyIdentityColumns
    ) {
        throw new Error(
            'Incomplete identity privacy contract: remove legacy reporter profiles and PII columns; ' +
                'validate absence of retired reporter columns and agent credit foreign keys. ' +
                'Apply migrateRemovePrelaunchLegacy.sql after the identity privacy migration before starting the backend.',
        );
    }
    if (!state.reviewContractReady) {
        throw new Error(
            'Prelaunch review contract incomplete: require frozen selections, issued revisions and no synthetic history. Apply migrateRemovePrelaunchLegacy.sql',
        );
    }
    if (!state.reviewProfileSchemaReady) {
        throw new Error(
            'Review Profile schema is incomplete: apply ' +
                'shared/db/scripts/migrateReviewProfileRelationalFilters.sql before starting the backend.',
        );
    }
    if (!state.thresholdPolicies || !state.thresholdRules) {
        throw new Error(
            'Incomplete signal threshold schema: apply the additive threshold policy migration before deployment.',
        );
    }

    const rewards = await postgres.pool.query<{ ready: boolean }>(`
        SELECT
            to_regclass('reward_tasks') IS NOT NULL
            AND to_regclass('task_completions') IS NOT NULL
            AND to_regclass('reward_coupons') IS NOT NULL
            AND to_regclass('reward_coupon_codes') IS NOT NULL
            AND to_regclass('reward_coupon_code_redemptions') IS NOT NULL
            AND EXISTS (
                SELECT 1 FROM pg_attribute a
                WHERE a.attrelid = to_regclass('reward_coupon_codes')
                    AND a.attname = 'redemptions_count'
                    AND a.attnotnull AND a.attnum > 0 AND NOT a.attisdropped
                    AND a.atttypid = 'integer'::regtype
            )
            AND (SELECT count(*) = 5 FROM pg_index i
                WHERE i.indexrelid IN (
                    to_regclass('task_completions_pending_uq'),
                    to_regclass('reward_coupons_completion_uq'),
                    to_regclass('reward_coupon_codes_hash_uq'),
                    to_regclass('reward_coupons_issue_request_key_uq'),
                    to_regclass('reward_coupon_code_redemptions_request_key_uq')
                )
                AND i.indisunique AND i.indisvalid AND i.indisready
            )
            AND EXISTS (
                SELECT 1 FROM pg_enum
                WHERE enumlabel = 'rewards:manage'
                  AND enumtypid = to_regtype('owner_superuser_scope')
            ) AS ready
    `);
    if (!rewards.rows[0]?.ready)
        throw new Error('Rewards schema missing or incomplete: apply shared/db/scripts/migrateRewards.sql before deployment');

    // The check-level DATE migration and its anonymous fact view must be fully
    // installed before any new reporting or live-storage anonymization is served.
    const privacy = await postgres.pool.query<{ ready: boolean }>(`
        SELECT
            to_regclass('anonymous_review_checks') IS NOT NULL
            AND to_regclass('review_anonymization_consents') IS NOT NULL
            AND to_regclass('review_anonymization_receipts') IS NOT NULL
            AND EXISTS (SELECT 1 FROM pg_attribute a WHERE a.attrelid=to_regclass('review_checks')
                AND a.attname='served_on' AND a.atttypid='date'::regtype AND a.attnotnull
                AND a.attnum>0 AND NOT a.attisdropped)
            AND EXISTS (SELECT 1 FROM pg_attribute a WHERE a.attrelid=to_regclass('ironbros')
                AND a.attname='anonymization_delay' AND a.attnotnull AND a.attnum>0 AND NOT a.attisdropped)
            AND EXISTS (SELECT 1 FROM pg_attribute a WHERE a.attrelid=to_regclass('review_sessions')
                AND a.attname='closed_at' AND a.attnum>0 AND NOT a.attisdropped)
            AND EXISTS (SELECT 1 FROM pg_attribute a WHERE a.attrelid=to_regclass('review_sessions')
                AND a.attname='anonymize_at' AND a.attnum>0 AND NOT a.attisdropped)
            AND EXISTS (SELECT 1 FROM pg_trigger tr
                WHERE tr.tgrelid=to_regclass('review_sessions')
                AND tr.tgname='review_sessions_snapshot_anonymization' AND tr.tgenabled <> 'D')
            AND position('anonymous_review_checks' in
                coalesce(pg_get_viewdef(to_regclass('signal_revision_check_counts')), '')) > 0
            AS ready
    `);
    if (!privacy.rows[0]?.ready) {
        throw new Error(
            'Incomplete review anonymization schema: apply migrateReviewAnonymization.sql ' +
                'after signal revisions before deploying report/MCP code.',
        );
    }
    if (!state.setTypeColumn || !state.setTypeCheck) {
        throw new Error(
            'Incomplete signal set schema: signal_sets.type must be NOT NULL with signal_sets_type_valid CHECK. ' +
                'For existing databases, explicitly apply shared/db/scripts/migrateSignalSetType.sql before deployment.',
        );
    }
}

export const closeDatabaseConnection = () => postgres.close();
