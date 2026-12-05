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
            ('review_session_signals_position_valid')
        ) AS expected(name)
        WHERE NOT EXISTS (
            SELECT 1 FROM pg_catalog.pg_constraint c
            JOIN pg_catalog.pg_class t ON t.oid = c.conrelid
            WHERE t.relnamespace = current_schema()::regnamespace
              AND t.relname IN ('review_sessions', 'review_session_signals')
              AND c.conname = expected.name AND c.contype = 'c' AND c.convalidated
        )
    `);
    if (frozenConstraints.rows.length)
        throw new Error(
            'Incomplete frozen-review constraints: ' + frozenConstraints.rows.map((row) => row.name).join(', '),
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
