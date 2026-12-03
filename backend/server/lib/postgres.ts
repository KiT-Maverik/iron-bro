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
            ) AS immutable
    `);
    const state = rows[0];
    if (!state?.counters || !state.allocate || !state.immutable) {
        throw new Error(
            'Incomplete signal schema: the category counter and both signal index triggers must be installed. ' +
            'Apply the fresh Drizzle baseline followed by shared/db/scripts/installSignalIndexAllocation.sql ' +
            'before starting the backend.',
        );
    }
}

export const closeDatabaseConnection = () => postgres.close();
