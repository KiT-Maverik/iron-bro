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
}
