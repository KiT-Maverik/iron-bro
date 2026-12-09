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
        reporterUnlinkGuards: boolean;
        registrationDrafts: boolean;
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
            to_regclass('threshold_policies') IS NOT NULL AS "thresholdPolicies",
            to_regclass('threshold_rules') IS NOT NULL AS "thresholdRules",
            (to_regclass('registration_drafts') IS NOT NULL AND
             to_regclass('registration_used_x_posts') IS NOT NULL AND
             to_regclass('registration_funnel_daily') IS NOT NULL AND
             to_regclass('registration_actions') IS NOT NULL) AS "registrationDrafts",
            (SELECT count(*) = 2 FROM pg_trigger tr
              JOIN pg_class tbl ON tbl.oid = tr.tgrelid
              WHERE tbl.relname IN ('signals', 'signal_proposals')
                AND (tbl.relname, tr.tgname) IN (
                    ('signals', 'signals_scrub_reporter_on_unlink'),
                    ('signal_proposals', 'signal_proposals_scrub_reporter_on_unlink'))
                AND tr.tgenabled <> 'D' AND NOT tr.tgisinternal) AS "reporterUnlinkGuards"
    `);
    const state = rows[0];
    if (!state?.registrationDrafts && process.env.IRON_BRO_REGISTRATION_V2_ENABLED === 'true') {
        throw new Error('Registration V2 schema missing: explicitly apply migrateRegistrationDrafts.sql');
    }
    if (!state.counters || !state.allocate || !state.immutable) {
        throw new Error(
            'Incomplete signal schema: the category counter and both signal index triggers must be installed. ' +
                'Apply the fresh Drizzle baseline followed by shared/db/scripts/installSignalIndexAllocation.sql ' +
                'before starting the backend.',
        );
    }
    if (!state.reporterUnlinkGuards) {
        throw new Error('Incomplete reporter privacy migration: installReporterAttributionPrivacy.sql is required');
    }
    if (!state.thresholdPolicies || !state.thresholdRules) {
        throw new Error(
            'Incomplete signal threshold schema: apply the additive threshold policy migration before deployment.',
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
