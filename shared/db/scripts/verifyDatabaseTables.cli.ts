import { readFileSync } from 'node:fs';
import pg from 'pg';
import { verifyDatabaseTables } from './verifyDatabaseTables.js';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error('DATABASE_URL is required for db:verify');

const client = new pg.Client({ connectionString });
try {
    await client.connect();
    await verifyDatabaseTables(client);
    // Reuse the same read-only SQL readiness checks as PostgreSQL importer tests:
    // required signal-index allocation and account-ownership triggers.
    await client.query(readFileSync(new URL('./verifyDatabaseReady.sql', import.meta.url), 'utf8'));
    console.log('Verified all canonical Drizzle tables and required PostgreSQL triggers');
} finally {
    await client.end();
}
