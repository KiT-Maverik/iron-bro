import pg from 'pg';

const { Client } = pg;

// Mandatory operator preflight for an existing populated UUID-schema database.
// PostgreSQL does not implement WHATWG URL normalization; validate in Node
// before running the destructive one-off SQL migration.
const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error('DATABASE_URL is required for the source URL migration preflight');

const client = new Client({ connectionString });
await client.connect();
try {
    const rows = await client.query(`
        SELECT 'publication' AS origin, id, type::text AS type, url
        FROM publications WHERE url IS NOT NULL
        UNION ALL
        SELECT 'book' AS origin, id, 'book' AS type, url
        FROM books WHERE url IS NOT NULL
    `);
    const invalid = [];
    const identities = new Map();
    for (const row of rows.rows) {
        let canonical;
        try {
            const parsed = new URL(row.url);
            if (!['https:', 'http:'].includes(parsed.protocol) || parsed.username || parsed.password)
                throw new Error('Non-public HTTP(S) URL');
            canonical = parsed.href;
        } catch {
            invalid.push(row.origin + '/' + row.id + ': invalid URL');
            continue;
        }
        if (row.url !== canonical) {
            invalid.push(row.origin + '/' + row.id + ': not canonical (' + canonical + ')');
        }
        const key = JSON.stringify([row.type, canonical]);
        const existing = identities.get(key);
        if (existing && existing.url !== row.url) {
            invalid.push(
                row.origin + '/' + row.id + ': canonical collision with ' + existing.origin + '/' + existing.id,
            );
        }
        identities.set(key, row);
    }
    if (invalid.length) {
        console.error('Source URL migration preflight failed. Resolve these records on a restored copy first:');
        for (const issue of invalid.slice(0, 50)) console.error('  ' + issue);
        if (invalid.length > 50) console.error('  ... and ' + (invalid.length - 50) + ' others');
        process.exitCode = 1;
    } else {
        console.log('Source URL preflight passed (' + rows.rowCount + ' legacy source rows).');
    }
} finally {
    await client.end();
}
