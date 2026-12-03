import { createDatabaseClient } from '@iron-bro/db/restricted';

import { config } from '../config.js';

export const postgres = createDatabaseClient({
    connectionString: config.databaseUrl,
    pool: { max: 10, statement_timeout: 5000, connectionTimeoutMillis: 5000 },
});

export const db = postgres.db;
export const verifyDatabaseConnection = () => postgres.checkConnection();
export const closeDatabaseConnection = () => postgres.close();
