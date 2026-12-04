import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import * as schema from '../shared/db/src/tables/index.restricted.js';
import { verifyDatabaseTables } from '../shared/db/scripts/verifyDatabaseTables.js';
import { importReviewedCatalogWithIds } from './importCatalog.js';
import { loadReviewedCatalog } from './loadReviewedCatalog.js';
import { writeCreatorSignalIds } from './writeCreatorSignalIds.js';

async function run(): Promise<void> {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error('Explicit DATABASE_URL is required for db:seed');
    const { entries, creatorSlugs } = await loadReviewedCatalog();
    const client = new pg.Client({ connectionString });
    try {
        await client.connect();
        await verifyDatabaseTables(client);
        await client.query(
            readFileSync(new URL('../shared/db/scripts/verifyDatabaseReady.sql', import.meta.url), 'utf8'),
        );
        const db = drizzle(client, { schema });
        const { signalIds } = await importReviewedCatalogWithIds(db, entries);
        const outputPath = fileURLToPath(new URL('./output/mikurlov-signal-ids.json', import.meta.url));
        await writeCreatorSignalIds(outputPath, creatorSlugs, signalIds);
        console.log(`Imported ${signalIds.size} signals; exported ${creatorSlugs.size} creator IDs to ${outputPath}`);
    } finally {
        await client.end();
    }
}

run().catch((error: unknown) => {
    console.error('Catalog seed failed:', error instanceof Error ? error.message : 'Unknown error');
    process.exitCode = 1;
});
