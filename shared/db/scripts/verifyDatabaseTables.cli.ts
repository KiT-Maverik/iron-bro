import pg from 'pg';
import { verifyDatabaseTables } from './verifyDatabaseTables.js';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error('DATABASE_URL is required for db:verify');

const client = new pg.Client({ connectionString });
try {
    await client.connect();
    await verifyDatabaseTables(client);
    console.log('Verified all tables declared in the canonical Drizzle schema');
} finally {
    await client.end();
}
