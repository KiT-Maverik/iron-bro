import { createDatabaseClient } from '@art/db/restricted';

import { config } from '../config.js';

export const postgres = createDatabaseClient({
    connectionString: config.databaseUrl,
});

export const db = postgres.db;
export const verifyDatabaseConnection = () => postgres.checkConnection();
export const closeDatabaseConnection = () => postgres.close();
