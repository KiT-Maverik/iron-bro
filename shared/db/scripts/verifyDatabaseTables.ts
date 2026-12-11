import { getTableName, is } from 'drizzle-orm';
import { PgTable } from 'drizzle-orm/pg-core';
import type { Client } from 'pg';
import * as schema from '../src/tables/index.restricted.js';

/**
 * Derive every required table from the SAME Drizzle exports used by
 * drizzle.config.ts. New tables become mandatory without updating a list.
 * Unlike to_regclass(), this cannot resolve a missing table from public when
 * verifying a separate disposable test schema.
 */
const canonicalSchemaValues: unknown[] = Object.values(schema);
export const requiredDrizzleTableNames = canonicalSchemaValues
    .filter((value): value is PgTable => is(value, PgTable))
    .map((table) => getTableName(table))
    .sort();

export async function verifyDatabaseTables(client: Client): Promise<void> {
    if (!requiredDrizzleTableNames.length) {
        throw new Error('Incomplete Iron Bro database: no Drizzle table declarations available');
    }
    const result = await client.query<{ table_name: string }>(`
        SELECT relname AS table_name
        FROM pg_catalog.pg_class
        WHERE relnamespace = current_schema()::regnamespace
          AND relkind IN ('r', 'p')
    `);
    const present = new Set(result.rows.map((row) => row.table_name));
    const missing = requiredDrizzleTableNames.filter((name) => !present.has(name));
    if (missing.length) {
        throw new Error(`Incomplete Iron Bro database: missing Drizzle tables: ${missing.join(', ')}`);
    }

    // A pre-existing PostgreSQL installation must apply the additive News migration.
    // Deriving table names above cannot detect new required columns and constraints.
    const newsReadiness = await client.query<{ missing: string }>(`
        WITH required(table_name, column_name, db_type) AS (
            VALUES
                ('news', 'id', 'bigint'),
                ('news', 'title', 'text'),
                ('news', 'category', 'text'),
                ('news', 'description', 'text'),
                ('news', 'created_at', 'timestamp with time zone'),
                ('meatbags', 'last_seen_news_id', 'bigint'),
                ('ironbros', 'last_consumed_news_id', 'bigint')
        )
        SELECT table_name || '.' || column_name AS missing
        FROM required
        WHERE NOT EXISTS (
            SELECT 1
            FROM information_schema.columns c
            WHERE c.table_schema = current_schema()
              AND c.table_name = required.table_name
              AND c.column_name = required.column_name
              AND c.data_type = required.db_type
              AND c.is_nullable = 'NO'
        )
        UNION ALL
        SELECT 'constraint:' || required.name FROM (VALUES
            ('news', 'news_title_length'),
            ('news', 'news_category_valid'),
            ('news', 'news_description_length'),
            ('meatbags', 'meatbags_news_cursor_nonnegative'),
            ('ironbros', 'ironbros_news_cursor_nonnegative')
        ) AS required(table_name, name)
        WHERE NOT EXISTS (
            SELECT 1 FROM pg_constraint c
            JOIN pg_class t ON t.oid = c.conrelid
            WHERE t.relnamespace = current_schema()::regnamespace
              AND t.relname = required.table_name
              AND c.conname = required.name
              AND c.contype = 'c'
              AND c.convalidated
        )
    `);
    if (newsReadiness.rows.length)
        throw new Error('Incomplete News schema (apply migrateNews.sql): ' +
            newsReadiness.rows.map((row) => row.missing).join(', '));

    const retiredSetTables = ['private_signal_sets', 'private_signal_set_members', 'signal_set_statistics'].filter(
        (table) => present.has(table),
    );
    if (retiredSetTables.length) {
        throw new Error(
            'Legacy Signal Set tables remain: ' +
                retiredSetTables.join(', ') +
                '. Apply migrateOwnedCommunitySignalSets.sql before deployment',
        );
    }

    const ownedSetModel = await client.query<{ missing: string }>(`
        WITH columns(name, must_be_not_null) AS (
            VALUES ('owner_user_id', false), ('visibility', true),
                   ('revision', true), ('created_at', true), ('updated_at', true)
        ), required_checks(name) AS (
            VALUES ('signal_sets_owned_community_valid'),
                   ('signal_sets_private_owner_valid'),
                   ('signal_sets_visibility_valid'),
                   ('signal_sets_revision_positive')
        )
        SELECT 'column:' || c.name AS missing FROM columns AS c
        WHERE NOT EXISTS (
            SELECT 1 FROM pg_catalog.pg_attribute AS a
            JOIN pg_catalog.pg_class AS t ON a.attrelid = t.oid
            WHERE t.relnamespace = current_schema()::regnamespace
              AND t.relname = 'signal_sets' AND a.attname = c.name
              AND a.attnum > 0 AND NOT a.attisdropped
              AND (NOT c.must_be_not_null OR a.attnotnull)
        )
        UNION ALL
        SELECT 'check:' || r.name AS missing FROM required_checks AS r
        WHERE NOT EXISTS (
            SELECT 1 FROM pg_catalog.pg_constraint AS c
            JOIN pg_catalog.pg_class AS t ON c.conrelid = t.oid
            WHERE t.relnamespace = current_schema()::regnamespace
              AND t.relname = 'signal_sets' AND c.conname = r.name
              AND c.contype = 'c' AND c.convalidated
        )
    `);
    if (ownedSetModel.rows.length) {
        throw new Error(
            'Incomplete consolidated Signal Set model: ' +
                ownedSetModel.rows.map((row) => row.missing).join(', ') +
                '. Apply migrateOwnedCommunitySignalSets.sql before deployment',
        );
    }

    const profileSetModel = await client.query<{
        canonical_link: boolean;
        owner_guard: boolean;
        privatization_guard: boolean;
    }>(`
        SELECT
            EXISTS (
                SELECT 1 FROM pg_attribute
                WHERE attrelid = 'review_profile_sets'::regclass AND attname = 'set_id'
                  AND attnotnull AND NOT attisdropped
            ) AND NOT EXISTS (
                SELECT 1 FROM pg_attribute
                WHERE attrelid = 'review_profile_sets'::regclass
                  AND attname IN ('private_set_id', 'public_set_id')
                  AND NOT attisdropped
            ) AS canonical_link,
            EXISTS (
                SELECT 1 FROM pg_trigger
                WHERE tgrelid = 'review_profile_sets'::regclass
                  AND tgname = 'review_profile_sets_owner_guard' AND tgenabled <> 'D'
            ) AS owner_guard,
            EXISTS (
                SELECT 1 FROM pg_trigger
                WHERE tgrelid = 'signal_sets'::regclass
                  AND tgname = 'signal_sets_private_profile_links_guard' AND tgenabled <> 'D'
            ) AS privatization_guard
    `);
    if (!Object.values(profileSetModel.rows[0] ?? {}).every(Boolean)) {
        throw new Error(
            'Incomplete Review Profile / Signal Set ownership protection: ' +
                'run installOwnedSignalSetProfileGuards.sql on the consolidated schema',
        );
    }

    // Application-generated Drizzle tables do not install composite constraints
    // or the parent guard: validate the explicit SQL migration separately.
    const discussionsReady = await client.query<{
        same_signal_fks: boolean;
        parent_trigger: boolean;
        approval_owner_binding: boolean;
    }>(`
        SELECT
            (SELECT count(*) = 2 FROM pg_constraint
             WHERE conrelid = 'signal_comments'::regclass AND contype = 'f' AND convalidated
               AND conname IN ('signal_comments_parent_same_signal_fk',
                               'signal_comments_revision_same_signal_fk')) AS same_signal_fks,
            EXISTS (SELECT 1 FROM pg_trigger tr
                WHERE tr.tgrelid = 'signal_comments'::regclass
                  AND tr.tgname = 'signal_comments_parent_guard'
                  AND tr.tgenabled <> 'D') AS parent_trigger,
            EXISTS (SELECT 1 FROM pg_attribute a
                WHERE a.attrelid = 'signal_comment_approvals'::regclass
                  AND a.attname = 'owner_meatbag_id' AND a.attnotnull
                  AND a.atttypid = 'uuid'::regtype) AS approval_owner_binding
    `);
    if (!Object.values(discussionsReady.rows[0] ?? {}).every(Boolean))
        throw new Error('Incomplete signal discussions: apply migrateSignalComments.sql before deployment');

    const legacyCompany = await client.query<{ exists: boolean }>(`
        SELECT EXISTS (
            SELECT 1 FROM pg_catalog.pg_attribute a
            JOIN pg_catalog.pg_class t ON t.oid = a.attrelid
            WHERE t.relnamespace = current_schema()::regnamespace
              AND t.relname = 'signal_deliveries' AND a.attname = 'company'
              AND a.attnum > 0 AND NOT a.attisdropped
        ) AS exists
    `);
    if (legacyCompany.rows[0]?.exists) {
        throw new Error('Legacy company column is not allowed; apply migrateReportDataMinimization.sql');
    }

    const legacyReviewNotes = await client.query<{ name: string }>(`
        SELECT a.attname AS name
        FROM pg_catalog.pg_attribute a
        WHERE a.attrelid = 'review_checks'::regclass
          AND a.attname IN ('user_note', 'signal_feedback_note')
          AND a.attnum > 0 AND NOT a.attisdropped
    `);
    if (legacyReviewNotes.rows.length) {
        throw new Error('Retired review text columns remain; apply migrateReviewNotesRemoval.sql');
    }

    const deliveryOwnership = await client.query<{
        direct_owner_removed: boolean;
        synthetic_marker_absent: boolean;
        mandatory_session: boolean;
        cascade_session: boolean;
        cascade_checks: boolean;
        indexes_present: boolean;
        triggers_present: boolean;
        rows_consistent: boolean;
    }>(`
        SELECT
            NOT EXISTS (
                SELECT 1 FROM pg_attribute a
                WHERE a.attrelid = 'review_sessions'::regclass AND a.attname = 'is_synthetic_legacy'
                  AND a.attnum > 0 AND NOT a.attisdropped
            ) AND EXISTS (
                SELECT 1 FROM pg_attribute a
                WHERE a.attrelid = 'review_sessions'::regclass AND a.attname = 'selection_snapshot'
                  AND a.attnotnull AND a.attnum > 0 AND NOT a.attisdropped
            ) AS synthetic_marker_absent,
            NOT EXISTS (
                SELECT 1 FROM pg_attribute a
                WHERE a.attrelid = 'signal_deliveries'::regclass AND a.attname = 'user_id'
                  AND a.attnum > 0 AND NOT a.attisdropped
            ) AS direct_owner_removed,
            EXISTS (
                SELECT 1 FROM pg_attribute a
                WHERE a.attrelid = 'signal_deliveries'::regclass AND a.attname = 'review_session_id'
                  AND a.attnum > 0 AND NOT a.attisdropped AND a.attnotnull
            ) AS mandatory_session,
            EXISTS (
                SELECT 1 FROM pg_constraint c
                WHERE c.conrelid = 'signal_deliveries'::regclass
                  AND c.confrelid = 'review_sessions'::regclass
                  AND c.contype = 'f' AND c.confdeltype = 'c' AND c.convalidated
            ) AS cascade_session,
            EXISTS (
                SELECT 1 FROM pg_constraint c
                WHERE c.conrelid = 'review_checks'::regclass
                  AND c.confrelid = 'signal_deliveries'::regclass
                  AND c.contype = 'f' AND c.confdeltype = 'c' AND c.convalidated
            ) AS cascade_checks,
            (SELECT count(*) = 4 FROM pg_indexes WHERE schemaname = current_schema()
              AND indexname IN (
                'signal_delivery_owner_keys_user_key_uq',
                'signal_delivery_owner_keys_delivery_uq',
                'signal_delivery_owner_keys_pending_free_uq',
                'signal_deliveries_session_idempotency_uq'
              )) AS indexes_present,
            (SELECT count(*) = 4 FROM pg_trigger tr
              WHERE tr.tgenabled <> 'D' AND NOT tr.tgisinternal
                AND tr.tgname IN (
                  'signal_deliveries_owner_key_check',
                  'signal_deliveries_profile_owner_before_write',
                  'signal_delivery_owner_keys_integrity_check',
                  'signal_delivery_owner_keys_delete_check'
                )
                AND tr.tgrelid IN ('signal_deliveries'::regclass, 'signal_delivery_owner_keys'::regclass)
            ) AS triggers_present,
            NOT EXISTS (
                SELECT 1 FROM signal_deliveries d
                LEFT JOIN review_sessions r ON r.id = d.review_session_id
                LEFT JOIN signal_delivery_owner_keys k ON k.signal_delivery_id = d.id
                WHERE r.id IS NULL OR k.signal_delivery_id IS NULL OR k.user_id <> r.user_id
                   OR k.idempotency_key <> d.idempotency_key
                   OR k.is_pending_free IS DISTINCT FROM
                      (NOT d.is_premium AND NOT d.is_reported AND d.agent_assignment_id IS NULL)
            ) AS rows_consistent
    `);
    if (!Object.values(deliveryOwnership.rows[0] ?? {}).every(Boolean))
        throw new Error(
            'Incomplete session-only delivery ownership: run/reconcile migrateDeliverySessionOwnership.sql',
        );

    const affiliationTriggers = await client.query<{ name: string }>(`
        SELECT required.name FROM (VALUES
            ('sources', 'sources_acquire_scoring_lock_before_write'),
            ('sources', 'sources_validate_affiliations_before_write'),
            ('sources', 'sources_affiliations_changed_after_write'),
            ('signal_sources', 'signal_sources_acquire_scoring_lock_before_write'),
            ('signal_sources', 'signal_sources_affiliations_changed_after_write'),
            ('signal_sets', 'signal_sets_guard_affiliations_delete')
        ) AS required(table_name, name)
        WHERE NOT EXISTS (
            SELECT 1 FROM pg_trigger tr JOIN pg_class tbl ON tbl.oid = tr.tgrelid
            WHERE tbl.relnamespace = current_schema()::regnamespace
              AND tbl.relname = required.table_name AND tr.tgname = required.name
              AND tr.tgenabled <> 'D' AND NOT tr.tgisinternal
              AND (required.name NOT IN (
                  'sources_acquire_scoring_lock_before_write',
                  'signal_sources_acquire_scoring_lock_before_write'
              ) OR (tr.tgtype & 1) = 0)
        )
    `);
    if (affiliationTriggers.rows.length)
        throw new Error(
            'Missing source affiliation triggers: ' + affiliationTriggers.rows.map((row) => row.name).join(', '),
        );

    const revisionReadiness = await client.query<{ ok: boolean }>(`
        SELECT
            to_regclass('signal_revisions') IS NOT NULL
            AND to_regclass('signal_revision_check_counts') IS NOT NULL
            AND NOT EXISTS (SELECT 1 FROM signals WHERE published_revision_id IS NULL)
            AND (SELECT count(*) = 4 FROM pg_trigger tr
                WHERE (tr.tgrelid, tr.tgname) IN (
                    (to_regclass('signals'), 'signals_publish_revision_after_write'),
                    (to_regclass('signal_revisions'), 'signal_revisions_immutable_before_write'),
                    (to_regclass('signal_sources'), 'signal_sources_publish_revision_after_write'),
                    (to_regclass('sources'), 'sources_publish_revision_after_write')
                ) AND tr.tgenabled <> 'D' AND NOT tr.tgisinternal)
            AND (SELECT count(*) = 2 FROM pg_constraint c
                WHERE (c.conrelid, c.conname) IN (
                    (to_regclass('signals'), 'signals_published_revision_fk'),
                    (to_regclass('review_checks'), 'review_checks_revision_signal_fk')
                ) AND c.convalidated) AS ok
    `);
    if (!revisionReadiness.rows[0]?.ok)
        throw new Error('Incomplete signal revisions. Apply shared/db/scripts/migrateSignalRevisions.sql');

    const signalSetType = await client.query<{ valid_column: boolean; valid_check: boolean }>(`
        SELECT
            EXISTS (
                SELECT 1 FROM pg_catalog.pg_attribute a
                JOIN pg_catalog.pg_class t ON t.oid = a.attrelid
                WHERE t.relnamespace = current_schema()::regnamespace
                  AND t.relname = 'signal_sets'
                  AND a.attname = 'type'
                  AND a.attnum > 0 AND NOT a.attisdropped AND a.attnotnull
            ) AS valid_column,
            EXISTS (
                SELECT 1 FROM pg_catalog.pg_constraint c
                JOIN pg_catalog.pg_class t ON t.oid = c.conrelid
                WHERE t.relnamespace = current_schema()::regnamespace
                  AND t.relname = 'signal_sets'
                  AND c.conname = 'signal_sets_type_valid'
                  AND c.contype = 'c' AND c.convalidated
            ) AS valid_check
    `);
    if (!signalSetType.rows[0]?.valid_column || !signalSetType.rows[0].valid_check) {
        throw new Error(
            'Incomplete Iron Bro database: signal_sets.type requires NOT NULL and the signal_sets_type_valid ' +
                'CHECK constraint. Apply shared/db/scripts/migrateSignalSetType.sql explicitly on existing databases.',
        );
    }

    const frozenConstraints = await client.query<{ name: string }>(`
        SELECT expected.name FROM (VALUES
            ('logical_reviews_batch_size_valid'),
            ('logical_reviews_creation_fingerprint_valid'),
            ('logical_reviews_selection_limit_valid'),
            ('logical_reviews_selection_progress_valid'),
            ('logical_reviews_selection_snapshot_object'),
            ('review_session_signals_position_valid'),
            ('review_agent_assignments_slot_valid'),
            ('review_agent_assignments_range_valid'),
            ('review_agent_assignments_cursor_valid'),
            ('signal_deliveries_assignment_review_required')
        ) AS expected(name)
        WHERE NOT EXISTS (
            SELECT 1 FROM pg_catalog.pg_constraint c
            JOIN pg_catalog.pg_class t ON t.oid = c.conrelid
            WHERE t.relnamespace = current_schema()::regnamespace
              AND t.relname IN ('review_sessions', 'review_session_signals', 'review_agent_assignments', 'signal_deliveries')
              AND c.conname = expected.name AND c.contype = 'c' AND c.convalidated
        )
    `);
    if (frozenConstraints.rows.length)
        throw new Error(
            'Incomplete frozen-review constraints: ' + frozenConstraints.rows.map((row) => row.name).join(', '),
        );

    const assignmentReadiness = await client.query<{ missing: string }>(`
        WITH required(name, kind) AS (
            VALUES
                ('signal_deliveries_assignment_same_review_fk', 'f'),
                ('review_agent_assignments_partition_before_write', 't'),
                ('signal_deliveries_assignment_pending_uq', 'i'),
                ('review_agent_assignments_session_slot_uq', 'i')
        )
        SELECT name AS missing FROM required WHERE NOT (
            (kind = 'f' AND EXISTS (
                SELECT 1 FROM pg_constraint c
                JOIN pg_class t ON t.oid = c.conrelid
                WHERE t.relnamespace = current_schema()::regnamespace
                  AND c.conname = name AND c.convalidated
            )) OR
            (kind = 't' AND EXISTS (
                SELECT 1 FROM pg_trigger tr
                JOIN pg_class t ON t.oid = tr.tgrelid
                WHERE t.relnamespace = current_schema()::regnamespace
                  AND tr.tgname = name AND tr.tgenabled <> 'D'
            )) OR
            (kind = 'i' AND EXISTS (
                SELECT 1 FROM pg_indexes WHERE schemaname = current_schema() AND indexname = name
            ))
        )
    `);
    if (assignmentReadiness.rows.length)
        throw new Error(
            'Incomplete assignment migration: ' + assignmentReadiness.rows.map((row) => row.missing).join(', '),
        );

    const thresholdConstraints = await client.query<{ name: string }>(`
        SELECT expected.name
        FROM (VALUES
            ('threshold_policies_revision_valid'),
            ('threshold_rules_position_valid'),
            ('threshold_rules_operator_valid'),
            ('threshold_rules_dimensions_valid'),
            ('threshold_rules_numeric_valid')
        ) AS expected(name)
        WHERE NOT EXISTS (
            SELECT 1 FROM pg_catalog.pg_constraint c
            JOIN pg_catalog.pg_class t ON t.oid = c.conrelid
            WHERE t.relnamespace = current_schema()::regnamespace
              AND t.relname IN ('threshold_policies', 'threshold_rules')
              AND c.conname = expected.name AND c.contype = 'c' AND c.convalidated
        )
    `);
    if (thresholdConstraints.rows.length) {
        throw new Error(
            'Incomplete signal threshold constraints: ' + thresholdConstraints.rows.map((row) => row.name).join(', '),
        );
    }

    const identityPrivacy = await client.query<{
        has_legacy_table: boolean;
        has_agent_credit: boolean;
        retired_reporter_columns: boolean;
    }>(`
        SELECT
            to_regclass(format('%I.reporter_profiles', current_schema())) IS NOT NULL AS has_legacy_table,
            EXISTS (
                SELECT 1 FROM pg_attribute a JOIN pg_class t ON t.oid=a.attrelid
                WHERE t.relnamespace=current_schema()::regnamespace
                  AND t.relname='signal_publication_proposals'
                  AND a.attname='credited_ironbro_user_id' AND a.attnum>0 AND NOT a.attisdropped
            ) AS has_agent_credit,
            EXISTS(SELECT 1 FROM information_schema.columns
              WHERE table_schema=current_schema() AND table_name IN ('signals','signal_proposals')
              AND column_name='reporter') AS retired_reporter_columns
    `);
    if (
        identityPrivacy.rows[0]?.has_legacy_table ||
        !identityPrivacy.rows[0]?.has_agent_credit ||
        identityPrivacy.rows[0]?.retired_reporter_columns
    )
        throw new Error(
            'Incomplete identity privacy migration. Apply migrateRemoveReporterProfilesExpand.sql then migrateRemoveReporterProfilesContract.sql after rollout; no personal reporter JSON may remain.',
        );
    const feedbackPrivacy = await client.query<{ legacy_feedback_identity: boolean }>(`
        SELECT EXISTS(SELECT 1 FROM information_schema.columns
          WHERE table_schema=current_schema() AND table_name='platform_feedback'
          AND column_name='reporter_profile_user_id') AS legacy_feedback_identity
    `);
    if (feedbackPrivacy.rows[0]?.legacy_feedback_identity)
        throw new Error(
            'Legacy personal identity FK remains in platform_feedback; complete identity privacy contract migration.',
        );
    const retiredReviewContract = await client.query<{ invalid: boolean }>(`
        SELECT
            EXISTS (SELECT 1 FROM information_schema.columns
              WHERE table_schema=current_schema() AND table_name='review_sessions'
              AND column_name='is_synthetic_legacy')
            OR EXISTS (SELECT 1 FROM information_schema.columns
              WHERE table_schema=current_schema() AND table_name IN ('review_checks','anonymous_review_checks')
              AND column_name='signal_revision_id' AND is_nullable='YES')
            OR EXISTS (SELECT 1 FROM information_schema.columns
              WHERE table_schema=current_schema() AND table_name='review_sessions'
              AND column_name='selection_snapshot' AND is_nullable='YES') AS invalid
    `);
    if (retiredReviewContract.rows[0]?.invalid)
        throw new Error('Prelaunch review contract cleanup is incomplete; run migrateRemovePrelaunchLegacy.sql');

    const consensusColumns = await client.query<{ table_name: string; column_name: string }>(`
        WITH expected(table_name, column_name) AS (
            VALUES ('review_checks', 'agent_suggested_verdict'),
                   ('signals', 'consensus_score'),
                   ('signal_sets', 'consensus_score')
        )
        SELECT e.table_name, e.column_name FROM expected e
        WHERE NOT EXISTS (
            SELECT 1 FROM pg_attribute a
            JOIN pg_class t ON t.oid = a.attrelid
            WHERE t.relnamespace = current_schema()::regnamespace
              AND t.relname = e.table_name AND a.attname = e.column_name
              AND a.attnum > 0 AND NOT a.attisdropped
        )
    `);
    if (consensusColumns.rows.length)
        throw new Error(
            'Incomplete verdict Consensus migration: ' +
                consensusColumns.rows.map((row) => row.table_name + '.' + row.column_name).join(', '),
        );

    const agentMaskConstraints = await client.query<{ name: string }>(`
        SELECT expected.name FROM (VALUES
            ('review_checks_agent_suggested_verdict_valid'),
            ('review_checks_agent_suggested_verdict_checked')
        ) AS expected(name)
        WHERE NOT EXISTS (
            SELECT 1 FROM pg_catalog.pg_constraint c
            WHERE c.conrelid = to_regclass('review_checks')
              AND c.conname = expected.name AND c.convalidated
              AND (
                   (expected.name = 'review_checks_agent_suggested_verdict_valid'
                       AND pg_get_constraintdef(c.oid) LIKE '%fix-now%'
                       AND pg_get_constraintdef(c.oid) LIKE '%put-in-backlog%'
                       AND pg_get_constraintdef(c.oid) LIKE '%too-expensive-to-fix%')
                   OR
                   (expected.name = 'review_checks_agent_suggested_verdict_checked'
                       AND pg_get_constraintdef(c.oid) LIKE '%suspected%'
                       AND pg_get_constraintdef(c.oid) LIKE '%withheld%')
               )
        )
    `);
    if (agentMaskConstraints.rows.length)
        throw new Error(
            'Incomplete agent recommendation schema upgrade: ' +
                agentMaskConstraints.rows.map((row) => row.name).join(', '),
        );

    const invalidScores = await client.query<{ table_name: string; column_name: string }>(`
        WITH expected(table_name, column_name, type_name) AS (
            VALUES
                ('signals', 'weight', 'integer'),
                ('signals', 'rating', 'double precision'),
                ('signals', 'performance_score', 'double precision'),
                ('signal_sets', 'weight', 'double precision'),
                ('signal_sets', 'rating', 'double precision'),
                ('signal_sets', 'performance_score', 'double precision')
        )
        SELECT e.table_name, e.column_name
        FROM expected e
        WHERE NOT EXISTS (
            SELECT 1 FROM pg_catalog.pg_class t
            JOIN pg_catalog.pg_attribute a ON a.attrelid = t.oid
            WHERE t.relnamespace = current_schema()::regnamespace
              AND t.relname = e.table_name
              AND a.attname = e.column_name
              AND a.attnum > 0 AND NOT a.attisdropped AND a.attnotnull
              AND pg_catalog.format_type(a.atttypid, a.atttypmod) = e.type_name
        )
    `);
    if (invalidScores.rows.length) {
        throw new Error(
            'Incomplete Iron Bro database: missing or incompatible score columns: ' +
                invalidScores.rows.map((row) => row.table_name + '.' + row.column_name).join(', '),
        );
    }
}
