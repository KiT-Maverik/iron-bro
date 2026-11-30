import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool, type PoolConfig } from 'pg';

import * as schema from '@tables/restricted';

export type ArtDatabase = NodePgDatabase<typeof schema>;

export interface DatabaseClientOptions {
    connectionString: string;
    pool?: Omit<PoolConfig, 'connectionString'>;
}

export interface DatabaseClient {
    db: ArtDatabase;
    pool: Pool;
    checkConnection: () => Promise<void>;
    close: () => Promise<void>;
}

export const createDatabaseClient = ({
    connectionString,
    pool: poolOptions,
}: DatabaseClientOptions): DatabaseClient => {
    const pool = new Pool({
        connectionString,
        ...poolOptions,
    });

    const db = drizzle(pool, { schema });

    return {
        db,
        pool,
        checkConnection: async () => {
            const client = await pool.connect();

            try {
                await client.query('select 1');
            } finally {
                client.release();
            }
        },
        close: () => pool.end(),
    };
};
