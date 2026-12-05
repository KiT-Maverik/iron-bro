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
import { importReviewedCatalogWithIds } from './importCatalog.js';
import { loadReviewedCatalog } from './loadReviewedCatalog.js';
import { writeCreatorSignalIds } from './writeCreatorSignalIds.js';
import { publicationSeeds } from './publications/index.js';

const connection = process.env.IRON_BRO_TEST_DATABASE_URL;
const dbRoot = fileURLToPath(new URL('../shared/db/', import.meta.url));
const sqlBootstrap = readFileSync(
    new URL('../shared/db/scripts/installSignalIndexAllocation.sql', import.meta.url),
    'utf8',
);

const reporterPrivacySql = readFileSync(
    new URL('../shared/db/scripts/installReporterAttributionPrivacy.sql', import.meta.url),
    'utf8',
);
const reviewAssignmentGuardsSql = readFileSync(
    new URL('../shared/db/scripts/installReviewAssignmentGuards.sql', import.meta.url),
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
test(
    'all 780 individually authored signals: real disposable PostgreSQL import and stable reimport',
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
            await client.query(reporterPrivacySql);
            await client.query(reviewAssignmentGuardsSql);
            const db = drizzle(client, { schema });
            const { entries, creatorSlugs } = await loadReviewedCatalog();
            const citationCount = entries.reduce((sum, e) => sum + (e.signal.supportingPublications?.length ?? 0), 0);
            const directSetCount = entries.reduce((sum, e) => sum + e.setSlugs.length, 0);
            const before = new Map(entries.map((e) => [e.signal.slug, e.sourcePath]));
            assert.equal(before.size, 780, 'all editorial signal slugs must be unique');
            const { setIds: resolved, signalIds } = await importReviewedCatalogWithIds(db, entries);
            assert.equal(Object.keys(resolved).length, 57);
            const first = (await client.query('SELECT id,slug,category,"index",source FROM signals')).rows;
            assert.equal(first.length, 780, 'exact canonical published signal count');

            // Integration coverage against real PostgreSQL after importing the reviewed catalog.
            // These are the same stable ordering, filter, LIMIT/OFFSET and cursor predicates used by the API.
            const [{ category: sampledCategory, total: filteredTotal }] = (
                await client.query(
                    'SELECT category, count(*)::int AS total FROM signals GROUP BY category HAVING count(*) >= 9 ORDER BY count(*) DESC LIMIT 1',
                )
            ).rows;
            assert.ok(filteredTotal >= 9, 'requires a category spanning multiple four-item pages');
            const pageSize = 4;
            const queryPage = async (page) =>
                (
                    await client.query(
                        'SELECT id, category, "index" FROM signals WHERE category = $1::signal_primary_category ORDER BY category, "index", id LIMIT $2 OFFSET $3',
                        [sampledCategory, pageSize, (page - 1) * pageSize],
                    )
                ).rows;
            const firstPage = await queryPage(1);
            const secondPage = await queryPage(2);
            assert.equal(firstPage.length, pageSize);
            assert.equal(secondPage.length, pageSize);
            assert.equal(new Set([...firstPage, ...secondPage].map((row) => row.id)).size, pageSize * 2);

            const cursorPosition = firstPage[firstPage.length - 1];
            const nextViaCursor = (
                await client.query(
                    'SELECT id FROM signals WHERE category = $1::signal_primary_category AND (category, "index", id) > ($1::signal_primary_category, $2, $3::uuid) ORDER BY category, "index", id LIMIT $4',
                    [sampledCategory, cursorPosition.index, cursorPosition.id, pageSize],
                )
            ).rows;
            assert.deepEqual(
                nextViaCursor.map((row) => row.id),
                secondPage.map((row) => row.id),
                'cursor and numbered pages traverse the same sequence',
            );

            const finalPageNumber = Math.ceil(filteredTotal / pageSize);
            assert.equal((await queryPage(finalPageNumber)).length, filteredTotal % pageSize || pageSize);
            assert.deepEqual(await queryPage(finalPageNumber + 1), []);
            const [{ total: independentTotal }] = (
                await client.query(
                    'SELECT count(*)::int AS total FROM signals WHERE category = $1::signal_primary_category',
                    [sampledCategory],
                )
            ).rows;
            assert.equal(independentTotal, filteredTotal, 'filtered totalCount is independent of page');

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
            assert.equal(indexKeys.size, 780, 'DB category index allocations are unique');
            const seedBySlug = new Map(entries.map((entry) => [entry.signal.slug, entry.signal]));
            for (const row of first) {
                assert.match(row.id, /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
                assert.ok(before.has(row.slug), 'published slug must come from exactly one manifest source');
                assert.equal(
                    row.source,
                    seedBySlug.get(row.slug)?.source,
                    'stored human/ai provenance must match seed',
                );
            }
            const output = mkdtempSync(join(tmpdir(), 'iron-bro-creator-ids-'));
            try {
                const reportPath = join(output, 'mikurlov-signal-ids.json');
                await writeCreatorSignalIds(reportPath, creatorSlugs, signalIds);
                const report = JSON.parse(readFileSync(reportPath, 'utf8'));
                const expected = Object.fromEntries(
                    first.filter((row) => creatorSlugs.has(row.slug)).map((row) => [row.slug, row.id]),
                );
                assert.equal(Object.keys(report).length, 102);
                assert.equal(
                    report['frontend-react-missing-error-boundaries'],
                    signalIds.get('frontend-react-missing-error-boundaries'),
                );
                assert.equal(
                    report['frontend-responsive-layout-breaks-at-supported-viewports'],
                    signalIds.get('frontend-responsive-layout-breaks-at-supported-viewports'),
                );
                assert.equal(
                    report['frontend-repeated-untokenized-design-values'],
                    signalIds.get('frontend-repeated-untokenized-design-values'),
                );
                assert.equal(
                    report['frontend-text-scaling-breaks-ui'],
                    signalIds.get('frontend-text-scaling-breaks-ui'),
                );
                assert.equal(
                    report['frontend-unbounded-text-overflow-breaks-layout'],
                    signalIds.get('frontend-unbounded-text-overflow-breaks-layout'),
                );
                assert.equal(
                    report['frontend-incomplete-async-ui-states'],
                    signalIds.get('frontend-incomplete-async-ui-states'),
                );
                assert.equal(
                    report['frontend-duplicate-action-submission'],
                    signalIds.get('frontend-duplicate-action-submission'),
                );
                assert.equal(
                    report['frontend-form-data-lost-after-failed-submission'],
                    signalIds.get('frontend-form-data-lost-after-failed-submission'),
                );
                assert.equal(
                    report['frontend-unsaved-changes-silently-discarded'],
                    signalIds.get('frontend-unsaved-changes-silently-discarded'),
                );
                assert.equal(
                    report['frontend-uncontrolled-search-request-frequency'],
                    signalIds.get('frontend-uncontrolled-search-request-frequency'),
                );
                assert.equal(
                    report['frontend-insufficient-interactive-target-size'],
                    signalIds.get('frontend-insufficient-interactive-target-size'),
                );
                assert.equal(
                    report['ci-formatting-autofix-deferred-until-after-merge'],
                    signalIds.get('ci-formatting-autofix-deferred-until-after-merge'),
                );
                // New human-reported seeds must be exported for later reporter-profile association.
                for (const slug of [
                    'api-client-controlled-pagination-size-without-server-cap',
                    'frontend-inconsistent-spacing-and-sizing-scale',
                ]) {
                    assert.ok(creatorSlugs.has(slug), `Missing creator attribution: ${slug}`);
                    assert.equal(report[slug], signalIds.get(slug), `Missing creator UUID mapping: ${slug}`);
                }
                assert.deepEqual(report, expected);
                const repeated = await importReviewedCatalogWithIds(db, entries);
                await writeCreatorSignalIds(reportPath, creatorSlugs, repeated.signalIds);
                assert.deepEqual(JSON.parse(readFileSync(reportPath, 'utf8')), report);
                const incomplete = new Map(signalIds);
                incomplete.delete([...creatorSlugs][0]);
                await assert.rejects(writeCreatorSignalIds(reportPath, creatorSlugs, incomplete));
                assert.deepEqual(JSON.parse(readFileSync(reportPath, 'utf8')), report);
            } finally {
                rmSync(output, { recursive: true, force: true });
            }
            const second = (await client.query('SELECT id,slug,category,"index" FROM signals')).rows;
            assert.equal(second.length, 780, 'repeat import does not duplicate source rows');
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
