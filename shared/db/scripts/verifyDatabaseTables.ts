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
}
