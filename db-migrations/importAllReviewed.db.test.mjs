import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';
import pg from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from '../shared/db/src/tables/index.restricted.js';
import { importReviewedCatalog } from './importCatalog.js';
import { publicationSeeds } from './publications/index.js';
import { SignalAuthoring_Schema } from '../shared/db/src/schemas/signalAuthoring.schema.js';

const connection = process.env.IRON_BRO_TEST_DATABASE_URL;
const dbRoot = fileURLToPath(new URL('../shared/db/', import.meta.url));
const root = fileURLToPath(new URL('../', import.meta.url));
const sqlBootstrap = readFileSync(
    new URL('../shared/db/scripts/installSignalIndexAllocation.sql', import.meta.url),
    'utf8',
);

function generateSql() {
    const output = mkdtempSync(join(tmpdir(), 'iron-bro-full-catalog-'));
    try {
        execFileSync('npm', ['run', 'db:generate'], {
            cwd: dbRoot,
            env: { ...process.env, IRON_BRO_DRIZZLE_OUT: output },
            timeout: 120000,
            stdio: 'pipe',
        });
        return readdirSync(output)
            .filter((f) => f.endsWith('.sql'))
            .sort()
            .flatMap((file) =>
                readFileSync(join(output, file), 'utf8')
                    .split('--> statement-breakpoint')
                    .map((s) => s.trim())
                    .filter(Boolean),
            );
    } finally {
        rmSync(output, { recursive: true, force: true });
    }
}
async function loadBatch() {
    const result = [];
    for (let agent = 1; agent <= 8; agent++) {
        const id = String(agent).padStart(2, '0');
        const assignment = JSON.parse(
            await readFile(join(root, 'docs/signal-migration/agent-' + id + '.json'), 'utf8'),
        );
        for (const sourcePath of assignment.sources) {
            const relativeTarget = sourcePath.replace(/^signals\//, 'db-migrations/signals/').replace(/\.md$/, '.ts');
            const target = join(root, relativeTarget);
            const module = await import(pathToFileURL(target).href);
            const signal = SignalAuthoring_Schema.parse(module.default);
            result.push({ signal, setSlugs: module.signalSetSlugs, sourcePath });
        }
    }
    assert.equal(result.length, 759);
    return result;
}
test(
    'all 759 individually authored signals: real disposable PostgreSQL import and stable reimport',
    {
        skip: !connection,
        timeout: 240000,
    },
    async () => {
        const client = new pg.Client({ connectionString: connection });
        const temp = 'full_catalog_' + randomUUID().replaceAll('-', '');
        await client.connect();
        try {
            await client.query('CREATE SCHEMA "' + temp + '"');
            await client.query('SET search_path TO "' + temp + '", public');
            for (const statement of generateSql())
                await client.query(statement.replaceAll('"public".', '"' + temp + '".'));
            await client.query(sqlBootstrap);
            const db = drizzle(client, { schema });
            const entries = await loadBatch();
            const citationCount = entries.reduce((sum, e) => sum + (e.signal.supportingPublications?.length ?? 0), 0);
            const directSetCount = entries.reduce((sum, e) => sum + e.setSlugs.length, 0);
            const before = new Map(entries.map((e) => [e.signal.slug, e.sourcePath]));
            assert.equal(before.size, 759, 'all editorial signal slugs must be unique');
            const resolved = await importReviewedCatalog(db, entries);
            assert.equal(Object.keys(resolved).length, 57);
            const first = (await client.query('SELECT id,slug,category,"index" FROM signals')).rows;
            assert.equal(first.length, 759, 'exact canonical published signal count');
            assert.equal(
                (await client.query('SELECT id FROM publications')).rowCount,
                publicationSeeds.length,
                'no duplicate publication identities are imported',
            );
            assert.equal(
                (await client.query('SELECT * FROM signal_publications')).rowCount,
                citationCount,
                'every unique supporting-publication reference has a DB link',
            );
            const setBefore = (
                await client.query('SELECT count(*)::int AS n FROM signal_set_members WHERE set_id <> $1', [
                    resolved['unclebob-signals'],
                ])
            ).rows[0].n;
            assert.equal(setBefore, directSetCount, 'every direct M:N set membership is persisted');
            const indexKeys = new Set(first.map((r) => r.category + ':' + r.index));
            assert.equal(indexKeys.size, 759, 'DB category index allocations are unique');
            for (const row of first) {
                assert.match(row.id, /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
                assert.ok(before.has(row.slug), 'published slug must come from exactly one manifest source');
            }
            await importReviewedCatalog(db, entries);
            const second = (await client.query('SELECT id,slug,category,"index" FROM signals')).rows;
            assert.equal(second.length, 759, 'repeat import does not duplicate source rows');
            const ids = new Map(first.map((row) => [row.slug, row.id + '|' + row.category + '|' + row.index]));
            for (const row of second)
                assert.equal(
                    row.id + '|' + row.category + '|' + row.index,
                    ids.get(row.slug),
                    'import must preserve PostgreSQL-generated UUID and category index',
                );
            assert.equal((await client.query('SELECT * FROM signal_publications')).rowCount, citationCount);
            assert.equal((await client.query('SELECT id FROM publications')).rowCount, publicationSeeds.length);
            assert.equal(
                (
                    await client.query('SELECT count(*)::int AS n FROM signal_set_members WHERE set_id <> $1', [
                        resolved['unclebob-signals'],
                    ])
                ).rows[0].n,
                directSetCount,
            );
        } finally {
            await client.query('RESET search_path').catch(() => {});
            await client.query('DROP SCHEMA IF EXISTS "' + temp + '" CASCADE').catch(() => {});
            await client.end();
        }
    },
);
