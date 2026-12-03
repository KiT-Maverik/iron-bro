import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';
import pg from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from '../shared/db/src/tables/index.restricted.js';
import { importReviewedCatalog } from './importCatalog.js';

const connectionString = process.env.IRON_BRO_TEST_DATABASE_URL;
const dbPackageRoot = fileURLToPath(new URL('../shared/db/', import.meta.url));
const bootstrapSql = readFileSync(
    new URL('../shared/db/scripts/installSignalIndexAllocation.sql', import.meta.url),
    'utf8',
);

function generateActualSchema(): string[] {
    const output = mkdtempSync(join(tmpdir(), 'iron-bro-catalog-drizzle-'));
    try {
        execFileSync('npm', ['run', 'db:generate'], {
            cwd: dbPackageRoot,
            env: { ...process.env, IRON_BRO_DRIZZLE_OUT: output },
            timeout: 120000,
            stdio: 'pipe',
        });
        const sqlFiles = readdirSync(output)
            .filter((filename) => filename.endsWith('.sql'))
            .sort();
        assert.ok(sqlFiles.length, 'Missing generated Drizzle baseline');
        return sqlFiles.flatMap((file) =>
            readFileSync(join(output, file), 'utf8')
                .split('--> statement-breakpoint')
                .map((statement) => statement.trim())
                .filter(Boolean),
        );
    } finally {
        rmSync(output, { recursive: true, force: true });
    }
}

const newSignal = (slug: string) => ({
    slug,
    name: 'Catalog integration signal',
    summary: 'A testable engineering quality problem',
    source: 'human' as const,
    category: 'ARC' as const,
    areas: ['backend'] as const,
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    description: null,
    problem: 'An identifiable engineering issue',
    consequences: 'A concrete adverse outcome',
    detection: 'Inspect a known behavior',
    remediation: 'Use a validated corrective action',
    exceptions: 'This pattern is appropriate in context',
    supportingPublications: null,
    reporter: null,
});

test(
    'real Drizzle catalog importer: 57 sets, 21 books, retry, multi-set links, deduplicated author union',
    {
        skip: !connectionString,
    },
    async () => {
        const client = new pg.Client({ connectionString });
        const tempSchema = 'catalog_import_test_' + randomUUID().replaceAll('-', '');
        await client.connect();
        try {
            await client.query('CREATE SCHEMA "' + tempSchema + '"');
            await client.query('SET search_path TO "' + tempSchema + '", public');
            for (const statement of generateActualSchema()) {
                await client.query(statement.replaceAll('"public".', '"' + tempSchema + '".'));
            }
            await client.query(bootstrapSql);
            const db = drizzle(client, { schema });
            const resolved = await importReviewedCatalog(db);
            assert.equal(Object.keys(resolved).length, 57);
            assert.equal(new Set(Object.values(resolved)).size, 57);
            assert.equal(
                (await client.query<{ count: string }>('SELECT count(*) FROM signal_sets')).rows[0]!.count,
                '57',
            );
            assert.equal((await client.query<{ count: string }>('SELECT count(*) FROM books')).rows[0]!.count, '21');
            const before = resolved['clean-code-1e'];

            const publications = [
                { slug: 'integration-book-source', type: 'book' as const, title: 'Source book', year: 2024 },
                {
                    slug: 'integration-article-source',
                    type: 'article' as const,
                    title: 'Source article',
                    url: 'https://example.org/source',
                },
            ];
            const reviewed = [
                {
                    signal: {
                        ...newSignal('cross-source-sample'),
                        supportingPublications: ['integration-book-source', 'integration-article-source'],
                    },
                    setSlugs: ['clean-code-1e', 'company-google', 'company-google'],
                },
                {
                    signal: { ...newSignal('unlinked-sample'), supportingPublications: ['integration-book-source'] },
                    setSlugs: [],
                },
            ];
            await importReviewedCatalog(db, reviewed, publications);
            const after = await importReviewedCatalog(db, reviewed, publications);
            const sources = await client.query<{ slug: string; signal_slug: string; type: string }>(
                'SELECT p.slug, s.slug AS signal_slug, p.type FROM signal_publications sp ' +
                    'JOIN publications p ON p.id = sp.publication_id ' +
                    'JOIN signals s ON s.id = sp.signal_id ORDER BY s.slug, p.slug',
            );
            assert.equal(
                (await client.query('SELECT * FROM publications')).rowCount,
                2,
                'both published sources have a single reusable row',
            );
            assert.equal(sources.rowCount, 3, 'one book reused by two signals and an article on one');
            assert.deepEqual(new Set(sources.rows.map((row) => row.type)), new Set(['book', 'article']));
            assert.equal(after['clean-code-1e'], before, 'slug upsert must preserve original DB-owned UUID');
            assert.equal(
                (await client.query<{ count: string }>('SELECT count(*) FROM signal_sets')).rows[0]!.count,
                '57',
            );
            assert.equal((await client.query<{ count: string }>('SELECT count(*) FROM books')).rows[0]!.count, '21');
            assert.equal((await client.query<{ count: string }>('SELECT count(*) FROM signals')).rows[0]!.count, '2');
            const links = await client.query<{ slug: string; set_slug: string }>(
                'SELECT s.slug, sets.slug AS set_slug FROM signal_set_members links ' +
                    'JOIN signals s ON s.id=links.signal_id ' +
                    'JOIN signal_sets sets ON sets.id=links.set_id ORDER BY s.slug, sets.slug',
            );
            assert.deepEqual(
                links.rows
                    .filter((row) => row.slug === 'cross-source-sample')
                    .map((row) => row.set_slug)
                    .sort(),
                ['clean-code-1e', 'company-google', 'unclebob-signals'],
                'the derived author aggregate must contain one deduplicated link',
            );
            assert.equal(
                links.rows.some((row) => row.slug === 'unlinked-sample'),
                false,
            );

            await assert.rejects(
                importReviewedCatalog(db, [{ signal: newSignal('should-roll-back'), setSlugs: ['unknown-set'] }]),
                /Unknown Signal Set slug/,
            );
            assert.equal(
                (await client.query<{ count: string }>('SELECT count(*) FROM signals')).rows[0]!.count,
                '2',
                'failure must roll back the entire editorial import transaction',
            );
            // Two different editorial files with the same slug must be rejected
            // before SQL begins. Upsert is allowed only across separate imports.
            const contentBefore = await client.query<{ name: string; summary: string }>(
                "SELECT name, summary FROM signals WHERE slug='cross-source-sample'",
            );
            const linksBefore = links.rows;
            const counterBefore = await client.query<{ last_index: string }>(
                "SELECT last_index::text FROM signal_category_counters WHERE category='ARC'",
            );
            await assert.rejects(
                importReviewedCatalog(db, [
                    {
                        sourcePath: 'signals/architecture/first-signal.md',
                        signal: {
                            ...newSignal('cross-source-sample'),
                            name: 'Overwriting first record',
                        },
                        setSlugs: ['company-amazon-aws'],
                    },
                    {
                        sourcePath: 'signals/architecture/second-signal.md',
                        signal: {
                            ...newSignal('cross-source-sample'),
                            name: 'Conflicting second record',
                        },
                        setSlugs: ['source-wcag'],
                    },
                ]),
                (error: unknown) =>
                    error instanceof Error &&
                    /Duplicate published signal slug "cross-source-sample"/.test(error.message) &&
                    error.message.includes('signals/architecture/first-signal.md') &&
                    error.message.includes('signals/architecture/second-signal.md'),
            );
            const contentAfter = await client.query<{ name: string; summary: string }>(
                "SELECT name, summary FROM signals WHERE slug='cross-source-sample'",
            );
            assert.deepEqual(contentAfter.rows, contentBefore.rows, 'duplicate batch must not overwrite content');
            const linksAfter = await client.query<{ slug: string; set_slug: string }>(
                'SELECT s.slug, sets.slug AS set_slug FROM signal_set_members links ' +
                    'JOIN signals s ON s.id=links.signal_id ' +
                    'JOIN signal_sets sets ON sets.id=links.set_id ORDER BY s.slug, sets.slug',
            );
            assert.deepEqual(linksAfter.rows, linksBefore, 'duplicate batch must not replace memberships');
            const counterAfter = await client.query<{ last_index: string }>(
                "SELECT last_index::text FROM signal_category_counters WHERE category='ARC'",
            );
            assert.deepEqual(counterAfter.rows, counterBefore.rows, 'no extra published index allocation');
            assert.equal(
                (await client.query<{ count: string }>('SELECT count(*) FROM signals')).rows[0]!.count,
                '2',
                'duplicate batch must not insert or remove a signal',
            );

            const signalIndices = await client.query<{ slug: string; index: number }>(
                'SELECT slug, "index" FROM signals ORDER BY "index"',
            );
            assert.deepEqual(
                signalIndices.rows.map((row) => row.index),
                [1, 2],
                'idempotent replay must not allocate extra indices',
            );
            await assert.rejects(
                importReviewedCatalog(
                    db,
                    [
                        {
                            signal: {
                                ...newSignal('bad-source-reference'),
                                supportingPublications: ['missing-publication'],
                            },
                            setSlugs: [],
                        },
                    ],
                    publications,
                ),
                /Unknown publication slug/,
            );
            await assert.rejects(
                importReviewedCatalog(db, reviewed, [
                    { ...publications[0], title: 'Conflicting bibliographic identity' },
                ]),
                /Conflicting publication identity/,
            );
            await importReviewedCatalog(
                db,
                [
                    {
                        signal: newSignal('unlinked-sample'),
                        setSlugs: [],
                    },
                ],
                publications,
            );
            const remainingLinks = await client.query<{ slug: string }>(
                'SELECT s.slug FROM signal_publications sp JOIN signals s ON sp.signal_id = s.id',
            );
            assert.equal(
                remainingLinks.rows.filter((row) => row.slug === 'unlinked-sample').length,
                0,
                're-importing a signal without publications removes stale links',
            );
            assert.equal(remainingLinks.rows.filter((row) => row.slug === 'cross-source-sample').length, 2);
        } finally {
            await client.query('ROLLBACK').catch(() => undefined);
            await client.query('SET search_path TO public').catch(() => undefined);
            await client.query('DROP SCHEMA IF EXISTS "' + tempSchema + '" CASCADE').catch(() => undefined);
            await client.end();
        }
    },
);
