import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash, randomUUID } from 'node:crypto';
import { test } from 'node:test';
import pg from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { and, eq } from 'drizzle-orm';
import * as schema from '../shared/db/src/tables/index.restricted.js';
import { importReviewedCatalog } from './importCatalog.js';
import { publicationSeeds } from './publications/index.js';
import { signalSetTypeBySlug } from './setTypeAssignments.js';

import { requiredDrizzleTableNames, verifyDatabaseTables } from '../shared/db/scripts/verifyDatabaseTables.js';

const connectionString = process.env.IRON_BRO_TEST_DATABASE_URL;
const dbPackageRoot = fileURLToPath(new URL('../shared/db/', import.meta.url));
const bootstrapSql = readFileSync(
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
const verifySql = readFileSync(new URL('../shared/db/scripts/verifyDatabaseReady.sql', import.meta.url), 'utf8');
const preflightSql = readFileSync(new URL('../shared/db/scripts/assertFreshDatabase.sql', import.meta.url), 'utf8');
const migrateSetTypeSql = readFileSync(
    new URL('../shared/db/scripts/migrateSignalSetType.sql', import.meta.url),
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

/** Direct SQL—not application authorization—must enforce same-account ownership. */
async function exerciseOwnerConstraints(client: pg.Client) {
    const identity = async () => {
        const { rows } = await client.query<{ id: string }>(
            "INSERT INTO users (auth_issuer, auth_subject) VALUES ('owner-integrity', $1) RETURNING id",
            [randomUUID()],
        );
        return rows[0]!.id;
    };
    const alice = await identity();
    const bob = await identity();
    const [profile] = (
        await client.query<{ id: string }>(
            "INSERT INTO review_profiles (user_id, name) VALUES ($1, 'My profile') RETURNING id",
            [alice],
        )
    ).rows;
    const profileId = profile!.id;
    const [session] = (
        await client.query<{ id: string }>(
            'INSERT INTO review_sessions (user_id, review_profile_id) VALUES ($1, $2) RETURNING id',
            [alice, profileId],
        )
    ).rows;
    const sessionId = session!.id;
    const wrongOwner = (query: string, params: readonly string[]) =>
        assert.rejects(
            client.query(query, [...params]),
            (error: unknown) => error instanceof Error && /different owner|owner is immutable/.test(error.message),
        );
    await wrongOwner('INSERT INTO review_sessions (user_id, review_profile_id) VALUES ($1,$2)', [bob, profileId]);
    await wrongOwner(
        'INSERT INTO signal_deliveries (user_id, review_session_id, idempotency_key, issuance_fingerprint) VALUES ($1,$2,$3,$4)',
        [bob, sessionId, randomUUID(), 'f'.repeat(64)],
    );
    await wrongOwner(
        'INSERT INTO signal_deliveries (user_id, review_profile_id, idempotency_key, issuance_fingerprint) VALUES ($1,$2,$3,$4)',
        [bob, profileId, randomUUID(), 'e'.repeat(64)],
    );
    await wrongOwner(
        "INSERT INTO review_ci_tokens (user_id, review_session_id, token_hash, expires_at) VALUES ($1,$2,$3,now()+interval '1 hour')",
        [bob, sessionId, 'b'.repeat(64)],
    );
    const [delivery] = (
        await client.query<{ id: string }>(
            'INSERT INTO signal_deliveries (user_id, review_session_id, review_profile_id, idempotency_key, issuance_fingerprint) VALUES ($1,$2,$3,$4,$5) RETURNING id',
            [alice, sessionId, profileId, randomUUID(), 'c'.repeat(64)],
        )
    ).rows;
    const [standalone] = (
        await client.query<{ id: string }>(
            'INSERT INTO signal_deliveries (user_id,idempotency_key,issuance_fingerprint) VALUES ($1,$2,$3) RETURNING id',
            [bob, randomUUID(), 'd'.repeat(64)],
        )
    ).rows;
    assert.ok(standalone!.id, 'nullable standalone deliveries remain valid');
    const [token] = (
        await client.query<{ id: string }>(
            "INSERT INTO review_ci_tokens (user_id,review_session_id,token_hash,expires_at) VALUES ($1,$2,$3,now()+interval '1 hour') RETURNING id",
            [alice, sessionId, 'a'.repeat(64)],
        )
    ).rows;
    await wrongOwner('UPDATE signal_deliveries SET user_id=$1 WHERE id=$2', [bob, delivery!.id]);
    await wrongOwner('UPDATE review_ci_tokens SET user_id=$1 WHERE id=$2', [bob, token!.id]);
    await wrongOwner('UPDATE review_sessions SET user_id=$1 WHERE id=$2', [bob, sessionId]);
    await wrongOwner('UPDATE review_profiles SET user_id=$1 WHERE id=$2', [bob, profileId]);
    await client.query('DELETE FROM review_profiles WHERE id=$1', [profileId]);
    const [remaining] = (
        await client.query<{ review_profile_id: string | null; review_session_id: string | null }>(
            'SELECT review_profile_id,review_session_id FROM signal_deliveries WHERE id=$1',
            [delivery!.id],
        )
    ).rows;
    assert.equal(remaining!.review_profile_id, null, 'profile deletion nulls only the profile FK');
    assert.equal(remaining!.review_session_id, sessionId);
    await client.query('DELETE FROM review_sessions WHERE id=$1', [sessionId]);
    const [detached] = (
        await client.query<{ review_session_id: string | null }>(
            'SELECT review_session_id FROM signal_deliveries WHERE id=$1',
            [delivery!.id],
        )
    ).rows;
    assert.equal(detached!.review_session_id, null, 'review deletion nulls only the review FK');
    const count = await client.query('SELECT id FROM review_ci_tokens WHERE id=$1', [token!.id]);
    assert.equal(count.rowCount, 0, 'review deletion cascades its CI tokens');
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
    recommendations: 'Use a validated corrective action',
    exceptions: 'This pattern is appropriate in context',
    supportingPublications: null,
    reporter: null,
});

test(
    'real Drizzle catalog importer: 57 sets, 21 books, retry, multi-set links, deduplicated author union',
    {
        skip: !connectionString,
    },
    async (t) => {
        const client = new pg.Client({ connectionString });
        const tempSchema = 'catalog_import_test_' + randomUUID().replaceAll('-', '');
        await client.connect();
        try {
            await client.query('CREATE SCHEMA "' + tempSchema + '"');
            await client.query('SET search_path TO "' + tempSchema + '", public');
            // Empty schema is eligible for a fresh bootstrap (no writes).
            await client.query(preflightSql);
            assert.ok(requiredDrizzleTableNames.includes('books'));
            assert.ok(requiredDrizzleTableNames.includes('review_web_sessions'));
            for (const statement of generateActualSchema()) {
                await client.query(statement.replaceAll('"public".', '"' + tempSchema + '".'));
            }
            await client.query(bootstrapSql);
            await client.query(reporterPrivacySql);
            await client.query(reviewAssignmentGuardsSql);
            await verifyDatabaseTables(client);
            await client.query(verifySql); // freshly initialized schema is complete
            await assert.rejects(
                client.query(preflightSql),
                /Fresh Drizzle bootstrap requires an empty database schema/,
            );
            // A required table previously omitted from the small SQL allowlist
            // must fail readiness, without actually destroying a populated table.
            await client.query('CREATE SCHEMA "' + tempSchema + '_broken"');
            await client.query('SET search_path TO "' + tempSchema + '_broken", public');
            for (const statement of generateActualSchema()) {
                await client.query(statement.replaceAll('"public".', '"' + tempSchema + '_broken".'));
            }
            await client.query(bootstrapSql);
            await client.query(reporterPrivacySql);
            await client.query(reviewAssignmentGuardsSql);
            await verifyDatabaseTables(client);
            await client.query('DROP TABLE books CASCADE');
            await assert.rejects(verifyDatabaseTables(client), /missing Drizzle tables: books/);
            await client.query('SET search_path TO "' + tempSchema + '", public');
            await client.query('DROP SCHEMA "' + tempSchema + '_broken" CASCADE');
            await exerciseOwnerConstraints(client);
            const partialSchema = 'partial_schema_' + randomUUID().replaceAll('-', '');
            await client.query('CREATE SCHEMA "' + partialSchema + '"');
            await client.query('CREATE TABLE "' + partialSchema + '".users (id uuid PRIMARY KEY)');
            await client.query('SET search_path TO "' + partialSchema + '"');
            await assert.rejects(verifyDatabaseTables(client), /Incomplete Iron Bro database/);
            await assert.rejects(client.query(verifySql), /Incomplete Iron Bro database/);
            await assert.rejects(
                client.query(preflightSql),
                /Fresh Drizzle bootstrap requires an empty database schema/,
            );
            await client.query('SET search_path TO "' + tempSchema + '", public');
            await client.query('DROP SCHEMA "' + partialSchema + '" CASCADE');

            // Simulate a PRE-upgrade populated schema, including one book-linked set.
            // Verify readiness rejects it before applying the explicit forward migration.
            await client.query('ALTER TABLE signal_sets DROP COLUMN type');
            await assert.rejects(verifyDatabaseTables(client), /signal_sets.type/);
            await assert.rejects(client.query(verifySql), /signal_sets.type/);
            const [legacyBookSet] = (
                await client.query<{ id: string }>(
                    "INSERT INTO signal_sets (slug,name) VALUES ('legacy-book-set','Legacy book set') RETURNING id",
                )
            ).rows;
            await client.query(
                "INSERT INTO signal_sets (slug,name) VALUES ('legacy-unclassified-set','Legacy unclassified set')",
            );
            await client.query(
                "INSERT INTO books (slug,title,description,authors,signal_set_id) VALUES ('legacy-book','Legacy book','Legacy source',ARRAY['Fixture Author']::text[],$1)",
                [legacyBookSet!.id],
            );
            await client.query(migrateSetTypeSql);
            await client.query(migrateSetTypeSql); // Upgrading twice must preserve the same classifications.
            const migrated = await client.query<{ slug: string; type: string }>(
                "SELECT slug,type FROM signal_sets WHERE slug LIKE 'legacy-%' ORDER BY slug",
            );
            assert.deepEqual(migrated.rows, [
                { slug: 'legacy-book-set', type: 'book' },
                { slug: 'legacy-unclassified-set', type: 'other' },
            ]);
            const migrationCheck = await client.query<{
                not_null: boolean;
                has_default: boolean;
                check_validated: boolean;
            }>(`
                SELECT a.attnotnull AS not_null,
                       pg_get_expr(d.adbin, d.adrelid) = '''other''::text' AS has_default,
                       EXISTS (
                           SELECT 1 FROM pg_constraint c
                           WHERE c.conrelid = 'signal_sets'::regclass
                             AND c.conname = 'signal_sets_type_valid'
                             AND c.contype = 'c' AND c.convalidated
                       ) AS check_validated
                FROM pg_attribute a
                LEFT JOIN pg_attrdef d ON d.adrelid = a.attrelid AND d.adnum = a.attnum
                WHERE a.attrelid = 'signal_sets'::regclass AND a.attname = 'type'
            `);
            assert.deepEqual(migrationCheck.rows, [{ not_null: true, has_default: true, check_validated: true }]);
            await assert.rejects(
                client.query("UPDATE signal_sets SET type = 'invalid' WHERE slug = 'legacy-unclassified-set'"),
                /signal_sets_type_valid/,
            );
            await verifyDatabaseTables(client);
            await client.query(verifySql);
            await client.query("DELETE FROM books WHERE slug = 'legacy-book'");
            await client.query("DELETE FROM signal_sets WHERE slug LIKE 'legacy-%'");

            const db = drizzle(client, { schema });
            const resolved = await importReviewedCatalog(db);
            assert.equal(Object.keys(resolved).length, 57);
            assert.equal(new Set(Object.values(resolved)).size, 57);
            assert.equal(
                (await client.query<{ count: string }>('SELECT count(*) FROM signal_sets')).rows[0]!.count,
                '57',
            );
            assert.equal((await client.query<{ count: string }>('SELECT count(*) FROM books')).rows[0]!.count, '21');
            assert.equal(
                (await client.query<{ count: string }>('SELECT count(*) FROM publications')).rows[0]!.count,
                String(publicationSeeds.length),
                'trusted bootstrap materializes every canonical publication before any reviewed signal',
            );
            const editorialTypes = async () => {
                const saved = await client.query<{ slug: string; type: string }>(
                    'SELECT slug,type FROM signal_sets ORDER BY slug',
                );
                assert.deepEqual(
                    Object.fromEntries(saved.rows.map((row) => [row.slug, row.type])),
                    signalSetTypeBySlug,
                );
            };
            await editorialTypes();
            const before = resolved['clean-code-1e'];

            // A proposal can create the publication first; editorial import must
            // adopt the slug without allocating a second UUID or clearing richer metadata.
            const articleUrl = 'https://example.org/source';
            // A real proposal slug derives from the exact (type, normalized URL) identity.
            const proposalSlug =
                'submitted-' +
                createHash('sha256')
                    .update(JSON.stringify(['article', new URL(articleUrl).href]))
                    .digest('hex');
            const [proposedArticle] = (
                await client.query<{ id: string }>(
                    'INSERT INTO publications (slug,type,title,url,year) VALUES ($1,$2,$3,$4,$5) RETURNING id',
                    [proposalSlug, 'article', 'Source article', articleUrl, 2025],
                )
            ).rows;
            assert.ok(proposedArticle);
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
            await editorialTypes(); // Re-import must preserve every curated classification.
            const sources = await client.query<{ slug: string; signal_slug: string; type: string }>(
                'SELECT p.slug, s.slug AS signal_slug, p.type FROM signal_publications sp ' +
                    'JOIN publications p ON p.id = sp.publication_id ' +
                    'JOIN signals s ON s.id = sp.signal_id ORDER BY s.slug, p.slug',
            );
            assert.equal(
                (await client.query('SELECT * FROM publications')).rowCount,
                publicationSeeds.length + 2,
                'the 27 curated references and both integration sources each have one reusable row',
            );
            assert.equal(sources.rowCount, 3, 'one book reused by two signals and an article on one');
            const [adopted] = (
                await client.query<{ id: string; slug: string; year: number | null }>(
                    "SELECT id,slug,year FROM publications WHERE url='https://example.org/source'",
                )
            ).rows;
            assert.equal(adopted!.id, proposedArticle!.id, 'trusted import preserves an existing publication UUID');
            assert.equal(adopted!.slug, 'integration-article-source', 'editorial slug replaces submitted slug');
            assert.equal(adopted!.year, 2025, 'omitted seed year must not erase validated proposal metadata');

            // Regression: a later editorial seed can omit the URL without revoking
            // the canonical citation identity or its existing published signal links.
            const omittedUrlPublications = publications.map((source) =>
                source.slug === 'integration-article-source'
                    ? { slug: source.slug, type: source.type, title: source.title }
                    : source,
            );
            await importReviewedCatalog(db, reviewed, omittedUrlPublications);
            const [afterOmission] = (
                await client.query<{ id: string; slug: string; url: string | null; year: number | null }>(
                    "SELECT id,slug,url,year FROM publications WHERE slug='integration-article-source'",
                )
            ).rows;
            assert.equal(afterOmission!.id, proposedArticle!.id, 'reimport must preserve canonical UUID');
            assert.equal(
                afterOmission!.url,
                'https://example.org/source',
                'omitted URL must not remove canonical identity',
            );
            assert.equal(afterOmission!.year, 2025, 'reimport must retain previously supplied optional metadata');
            const publicationLinksAfterOmission = await client.query<{ publication_id: string }>(
                'SELECT sp.publication_id FROM signal_publications sp JOIN signals s ON s.id=sp.signal_id ' +
                    "WHERE s.slug='cross-source-sample' AND sp.publication_id=$1",
                [proposedArticle!.id],
            );
            assert.equal(publicationLinksAfterOmission.rowCount, 1, 'reimport must retain the published citation link');

            // A subsequent proposal can resolve the exact (type, URL) source, rather
            // than creating a second publication after a silent NULL overwrite.
            const [laterProposal] = (
                await client.query<{ id: string }>(
                    'INSERT INTO signal_proposals (name,summary,source,category,areas,problem,' +
                        'consequences,detection,recommendations,exceptions) VALUES (' +
                        "'Later citing proposal','Source reuse','human','ARC','{backend}'," +
                        "'Problem','Consequence','Detection','Remediation','Exception') RETURNING id",
                )
            ).rows;
            const [reusedPublication] = (
                await client.query<{ id: string }>(
                    "SELECT id FROM publications WHERE type='article' AND url='https://example.org/source'",
                )
            ).rows;
            assert.equal(reusedPublication!.id, proposedArticle!.id, 'proposal URL lookup must reuse the same UUID');
            await client.query('INSERT INTO signal_proposal_publications (proposal_id,publication_id) VALUES ($1,$2)', [
                laterProposal!.id,
                reusedPublication!.id,
            ]);
            const reuseLinks = await client.query<{ publication_id: string }>(
                'SELECT publication_id FROM signal_proposal_publications WHERE proposal_id=$1',
                [laterProposal!.id],
            );
            assert.equal(reuseLinks.rowCount, 1);
            assert.equal(reuseLinks.rows[0]!.publication_id, proposedArticle!.id);
            assert.equal(
                (await client.query("SELECT id FROM publications WHERE url='https://example.org/source'")).rowCount,
                1,
                'the publication URL remains unique after editorial reimport and subsequent citation',
            );
            // P1 regression: conflicting *editorial* slugs must not steal a
            // canonical URL, rename previously imported sources or break authored
            // publication references. An earlier write in the same transaction
            // must also roll back when the conflict is detected.
            await assert.rejects(
                importReviewedCatalog(db, reviewed, [
                    { ...publications[0]!, publisher: 'Proposed editorial publisher' },
                    {
                        ...publications[1]!,
                        slug: 'integration-other-editorial-slug',
                    },
                ]),
                /Conflicting editorial publication slug for canonical URL: existing "integration-article-source", incoming "integration-other-editorial-slug"/,
            );
            const [afterConflictingImport] = (
                await client.query<{ id: string; slug: string; url: string | null }>(
                    'SELECT id, slug, url FROM publications WHERE id = $1',
                    [proposedArticle!.id],
                )
            ).rows;
            assert.deepEqual(
                afterConflictingImport,
                { id: proposedArticle!.id, slug: 'integration-article-source', url: articleUrl },
                'failed conflicting editorial import must retain the original slug, UUID and URL',
            );
            const [bookAfterRollback] = (
                await client.query<{ publisher: string | null }>(
                    "SELECT publisher FROM publications WHERE slug = 'integration-book-source'",
                )
            ).rows;
            assert.equal(
                bookAfterRollback!.publisher,
                null,
                'transaction must roll back earlier source metadata updates',
            );
            assert.equal(
                (await client.query("SELECT id FROM publications WHERE slug = 'integration-other-editorial-slug'"))
                    .rowCount,
                0,
                'conflicting editorial slug must never become an alias or independent row',
            );
            assert.equal(
                (
                    await client.query(
                        'SELECT sp.publication_id FROM signal_publications sp ' +
                            "JOIN signals s ON s.id = sp.signal_id WHERE s.slug = 'cross-source-sample' " +
                            'AND sp.publication_id = $1',
                        [proposedArticle!.id],
                    )
                ).rowCount,
                1,
                'failed rename must preserve existing signal citation',
            );
            await importReviewedCatalog(db, reviewed, publications);
            assert.equal(
                (await client.query("SELECT id FROM publications WHERE slug = 'integration-article-source'")).rows[0]!
                    .id,
                proposedArticle!.id,
                'subsequent import must still resolve old editorial slug',
            );

            // Catch ambiguous identities within a single batch before any writes.
            await assert.rejects(
                importReviewedCatalog(
                    db,
                    [],
                    [
                        { ...publications[1]!, slug: 'collision-first' },
                        { ...publications[1]!, slug: 'collision-second' },
                    ],
                ),
                /Conflicting publication URL identity in batch: collision-first and collision-second/,
            );
            await verifyDatabaseTables(client);
            await client.query(verifySql); // normal restart after persisted signals is read-only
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

            // Exercise the actual REST and MCP SQL service functions against real
            // PostgreSQL memberships, not mocked query responses.
            // Dynamic import preserves the backend package's ESM-only dependencies
            // when this catalog test is run from the root CommonJS package.
            const { listSignalSets, listAllSignalSets } =
                await import('../backend/server/services/sets/set.service.js');
            const suffix = randomUUID().replaceAll('-', '');
            const fixtureSignal = async (
                label: string,
                category: 'ARC' | 'SEC',
                areas: ['backend'] | ['frontend'],
                languages: ['typescript'] | ['javascript'] | ['agnostic'],
                frameworks: ['react'] | ['vue'] | ['agnostic'],
            ) => {
                const [saved] = await db
                    .insert(schema.Signals_Table)
                    .values({
                        slug: `set-filter-${label}-${suffix}`,
                        name: `Set filter fixture ${label}`,
                        summary: 'PostgreSQL set directory intersection fixture',
                        source: 'human',
                        category,
                        areas,
                        languages,
                        frameworks,
                        problem: 'Test independent membership facets',
                        consequences: 'Incorrect filtered sets',
                        detection: 'Execute the correlated EXISTS',
                        recommendations: 'Require same-signal intersection',
                        exceptions: 'No exception for fixture',
                        reporter: null,
                    })
                    .returning({ id: schema.Signals_Table.id });
                assert.ok(saved);
                return saved.id;
            };
            const backendVue = await fixtureSignal('backend-vue', 'ARC', ['backend'], ['typescript'], ['vue']);
            const frontendReact = await fixtureSignal('frontend-react', 'SEC', ['frontend'], ['javascript'], ['react']);
            const matching = await fixtureSignal('matching', 'ARC', ['backend'], ['typescript'], ['react']);
            const universal = await fixtureSignal('universal', 'ARC', ['backend'], ['agnostic'], ['agnostic']);
            const names = [
                'A Different members',
                'B Exact match',
                'C Agnostic match',
                'D Second exact match',
                'E Third exact match',
                'F Fourth exact match',
                'G Empty set',
            ];
            const fixtures = await db
                .insert(schema.SignalSets_Table)
                .values(
                    names.map((name, index) => ({
                        slug: `set-filter-${index}-${suffix}`,
                        name,
                        type: 'dynamic' as const,
                    })),
                )
                .returning({ id: schema.SignalSets_Table.id });
            assert.equal(fixtures.length, 7);
            const membership = (setIndex: number, signalId: string) => ({
                setId: fixtures[setIndex]!.id,
                signalId,
            });
            await db
                .insert(schema.SignalSetMembers_Table)
                .values([
                    membership(0, backendVue),
                    membership(0, frontendReact),
                    membership(1, matching),
                    membership(2, universal),
                    membership(3, matching),
                    membership(4, matching),
                    membership(5, matching),
                ]);
            const requested = {
                type: 'dynamic' as const,
                category: 'ARC' as const,
                area: 'backend' as const,
                languages: 'typescript',
                frameworks: 'react',
            };
            const firstPage = await listSignalSets({ ...requested, limit: 4, page: 1 }, db);
            assert.equal(firstPage.totalCount, 5, 'COUNT must use filtered set membership');
            assert.deepEqual(
                firstPage.sets.map((set) => set.name),
                names.slice(1, 5),
                'different signals satisfying separate facets must NOT produce a match',
            );
            const secondPage = await listSignalSets({ ...requested, limit: 4, page: 2 }, db);
            assert.equal(secondPage.totalCount, 5);
            assert.deepEqual(
                secondPage.sets.map((set) => set.name),
                [names[5]],
            );
            assert.equal(firstPage.sets[0]!.signalCount, 1, 'metadata uses actual membership');
            const allMatches = await listAllSignalSets(requested, db);
            assert.deepEqual(
                allMatches.sets.map((set) => set.name),
                names.slice(1, 6),
            );
            const agnosticOnly = await listSignalSets(
                { type: 'dynamic', languages: 'agnostic', frameworks: 'agnostic', limit: 4 },
                db,
            );
            assert.deepEqual(
                agnosticOnly.sets.map((set) => set.name),
                [names[2]],
            );
            const agnosticMcp = await listAllSignalSets(
                { type: 'dynamic', languages: 'agnostic', frameworks: 'agnostic' },
                db,
            );
            assert.deepEqual(
                agnosticMcp.sets.map((set) => set.name),
                [names[2]],
            );
            const typeOnly = await listSignalSets({ type: 'dynamic', limit: 4 }, db);
            assert.equal(typeOnly.totalCount, 7, 'set type filtering includes empty and mismatching sets');
            assert.equal((await listAllSignalSets({ type: 'dynamic' }, db)).sets.length, 7);
            assert.equal((await listSignalSets({ type: 'book', limit: 4 }, db)).totalCount, 21);

            // Verify the production set analytics SQL against the isolated fresh PostgreSQL schema.
            // Page reads must not affect deliveries; one issuance can contain multiple checks.
            await t.test(
                'set analytics counts MCP issuances, aggregates member buckets and suppresses private data',
                async () => {
                    const { listPublishedSignals } =
                        await import('../backend/server/services/signals/signal.service.js');
                    const { getPublicSignalSetStatistics } =
                        await import('../backend/server/services/sets/setAnalytics.service.js');
                    const setId = fixtures[1]!.id;
                    const setScores = { weight: 3.5, rating: 0.125, performanceScore: 0.289 };
                    await db
                        .update(schema.SignalSets_Table)
                        .set(setScores)
                        .where(eq(schema.SignalSets_Table.id, setId));
                    await db.insert(schema.SignalSetMembers_Table).values({ setId, signalId: universal });
                    const catalog = await listPublishedSignals({ setId, limit: 4 }, db);
                    assert.equal(catalog.totalCount, 2);
                    const pageCounts = await db
                        .select()
                        .from(schema.SignalSetStatistics_Table)
                        .where(eq(schema.SignalSetStatistics_Table.setId, setId));
                    assert.equal(pageCounts.length, 0, 'browsing must never increment the legacy set delivery counter');

                    // Each raw member bucket is below five, but the aggregate crosses the privacy gate.
                    await db.insert(schema.SignalStatistics_Table).values([
                        { signalId: matching, parameter: 'delivery', value: 'served', count: 4 },
                        { signalId: universal, parameter: 'delivery', value: 'served', count: 4 },
                        { signalId: matching, parameter: 'finding', value: 'suspected', count: 3 },
                        { signalId: universal, parameter: 'finding', value: 'suspected', count: 4 },
                        { signalId: matching, parameter: 'userVerdict', value: 'confirmed', count: 2 },
                        { signalId: universal, parameter: 'userVerdict', value: 'confirmed', count: 2 },
                    ]);
                    const [owner] = await db
                        .insert(schema.Users_Table)
                        .values({ authIssuer: 'set-analytics-integration', authSubject: randomUUID() })
                        .returning({ id: schema.Users_Table.id });
                    assert.ok(owner);
                    const issue = async (selectedSetId: string) => {
                        const [row] = await db
                            .insert(schema.SignalDeliveries_Table)
                            .values({
                                userId: owner.id,
                                signalSetId: selectedSetId,
                                idempotencyKey: randomUUID(),
                                issuanceFingerprint: 'a'.repeat(64),
                                isPremium: true,
                            })
                            .returning({ id: schema.SignalDeliveries_Table.id });
                        assert.ok(row);
                        return row.id;
                    };
                    const addChecks = async (id: string) =>
                        db.insert(schema.ReviewChecks_Table).values([
                            {
                                signalDeliveryId: id,
                                signalId: matching,
                                checkStatus: 'checked',
                                finding: 'suspected',
                                userVerdict: 'confirmed',
                                fixStatus: 'fixed',
                                userNote: 'withheld',
                                checkedAt: new Date(),
                                reportedAt: new Date(),
                            },
                            {
                                signalDeliveryId: id,
                                signalId: universal,
                                checkStatus: 'checked',
                                finding: 'suspected',
                                userVerdict: 'false-positive',
                                fixStatus: 'withheld',
                                userNote: 'withheld',
                                checkedAt: new Date(),
                                reportedAt: new Date(),
                            },
                        ]);
                    for (let index = 0; index < 9; index += 1) await addChecks(await issue(setId));
                    assert.equal(await getPublicSignalSetStatistics(setId, db), null, 'nine deliveries are private');

                    // A tenth distinct issuance unlocks statistics even with only 18 checks.
                    // The confirmation rate stays hidden until there are twenty decisions.
                    const tenthDelivery = await issue(setId);
                    const beforeRate = await getPublicSignalSetStatistics(setId, db);
                    assert.ok(beforeRate);
                    assert.equal(beforeRate.setDeliveries, 10);
                    assert.equal(beforeRate.issuedChecks, 18);
                    assert.equal(beforeRate.confirmationRate, null, 'fewer than twenty verdicts suppresses the rate');
                    await addChecks(tenthDelivery);
                    const otherSetDelivery = await issue(fixtures[2]!.id);
                    await db.insert(schema.ReviewChecks_Table).values({
                        signalDeliveryId: otherSetDelivery,
                        signalId: universal,
                        checkStatus: 'checked',
                        finding: 'suspected',
                        userVerdict: 'confirmed',
                        fixStatus: 'fixed',
                        userNote: 'withheld',
                        checkedAt: new Date(),
                        reportedAt: new Date(),
                    });
                    const stats = await getPublicSignalSetStatistics(setId, db);
                    assert.ok(stats);
                    assert.equal(stats.setDeliveries, 10, 'delivery count is distinct from check count');
                    assert.deepEqual(stats.scores, setScores, 'API reads persisted set averages without recomputing');
                    assert.equal(stats.issuedChecks, 20, 'all member checks count once each');
                    assert.equal(stats.checked, 20);
                    assert.equal(stats.suspected, 20);
                    assert.equal(stats.confirmed, 10, 'other-set verdicts must not leak into this set');
                    assert.equal(stats.falsePositive, 10);
                    assert.equal(stats.confirmationRate, 0.5, 'twenty balanced explicit verdicts disclose a 50% rate');
                    assert.equal(stats.memberPerformance.delivery.served, 8, 'sum before suppressing each bucket');
                    assert.equal(stats.memberPerformance.finding.suspected, 7);
                    assert.equal(
                        stats.memberPerformance.userVerdict.confirmed,
                        undefined,
                        'aggregated buckets below five are suppressed, not rendered as zero',
                    );
                    const pageCountsAfter = await db
                        .select()
                        .from(schema.SignalSetStatistics_Table)
                        .where(eq(schema.SignalSetStatistics_Table.setId, setId));
                    assert.equal(pageCountsAfter.length, 0, 'SQL projection does not use the legacy mixed counter');

                    // A signal with too few MCP deliveries must not expose its persisted scores.
                    const { getPublishedSignal } = await import('../backend/server/services/signals/signal.service.js');
                    const sparse = await getPublishedSignal({ id: universal }, db);
                    assert.equal(sparse?.statistics, null);
                    const signalScores = { weight: -7, rating: -0.21, performanceScore: -0.49 };
                    await db
                        .update(schema.Signals_Table)
                        .set(signalScores)
                        .where(eq(schema.Signals_Table.id, matching));
                    await db
                        .update(schema.SignalStatistics_Table)
                        .set({ count: 12 })
                        .where(
                            and(
                                eq(schema.SignalStatistics_Table.signalId, matching),
                                eq(schema.SignalStatistics_Table.parameter, 'delivery'),
                                eq(schema.SignalStatistics_Table.value, 'served'),
                            ),
                        );
                    const signalDetail = await getPublishedSignal({ id: matching }, db);
                    assert.deepEqual(signalDetail?.statistics?.scores, signalScores);
                    assert.equal(signalDetail?.statistics?.delivery.served, 12);
                    assert.equal(Object.hasOwn(signalDetail ?? {}, 'scoreWeight'), false);
                    assert.equal(Object.hasOwn(signalDetail ?? {}, 'scoreRating'), false);
                },
            );
        } finally {
            await client.query('ROLLBACK').catch(() => undefined);
            await client.query('SET search_path TO public').catch(() => undefined);
            await client.query('DROP SCHEMA IF EXISTS "' + tempSchema + '" CASCADE').catch(() => undefined);
            await client.end();
        }
    },
);
