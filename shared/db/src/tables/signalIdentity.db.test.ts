import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import pg from 'pg';
import type { Client } from 'pg';
import { signalCategoryCodeValues } from '../constants/signal.constraints.js';

const connectionString = process.env.IRON_BRO_TEST_DATABASE_URL;
const bootstrapSql = readFileSync(new URL('../../scripts/installSignalIndexAllocation.sql', import.meta.url), 'utf8');
const dbPackageRoot = fileURLToPath(new URL('../../', import.meta.url));

/**
 * Generate a REAL Drizzle baseline, not a fixture approximating the tables.
 * This invokes the same db:generate entrypoint used for deployment, with an
 * ephemeral output path so the repository's migrations directory is unchanged.
 */
function generateDrizzleBaseline(): string[] {
    const out = mkdtempSync(join(tmpdir(), 'iron-bro-drizzle-'));
    try {
        execFileSync('npm', ['run', 'db:generate'], {
            cwd: dbPackageRoot,
            env: { ...process.env, IRON_BRO_DRIZZLE_OUT: out },
            timeout: 120000,
            stdio: 'pipe',
        });
        const migrations = readdirSync(out)
            .filter((name) => name.endsWith('.sql'))
            .sort();
        assert.ok(migrations.length, 'Drizzle should generate an initial SQL migration');
        return migrations.flatMap((name) =>
            readFileSync(join(out, name), 'utf8')
                .split('--> statement-breakpoint')
                .map((statement) => statement.trim())
                .filter(Boolean),
        );
    } finally {
        rmSync(out, { recursive: true, force: true });
    }
}

let cachedStatements: string[] | null = null;
function generatedStatements() {
    cachedStatements ??= generateDrizzleBaseline();
    return cachedStatements;
}

/** Only an explicitly configured disposable PostgreSQL DB is used; objects live in an isolated schema. */
async function withSchema(run: (db: Client, schema: string) => Promise<void>) {
    const db = new pg.Client({ connectionString });
    const schema = 'signal_identity_test_' + randomUUID().replaceAll('-', '');
    await db.connect();
    try {
        await db.query('CREATE SCHEMA "' + schema + '"');
        await db.query('SET search_path TO "' + schema + '", public');
        // Drizzle explicitly qualifies some enums as "public"; remap those only
        // into the disposable schema so tests cannot create global objects.
        for (const statement of generatedStatements()) {
            const isolated = statement.replaceAll('"public".', '"' + schema + '".');
            await db.query(isolated);
        }
        await run(db, schema);
    } finally {
        await db.query('ROLLBACK').catch(() => undefined);
        await db.query('SET search_path TO public').catch(() => undefined);
        await db.query('DROP SCHEMA IF EXISTS "' + schema + '" CASCADE');
        await db.end();
    }
}

const publishSql = [
    'INSERT INTO signals(slug,name,summary,source,category,areas,problem,consequences,detection,recommendations,exceptions)',
    "VALUES ('signal-' || replace(gen_random_uuid()::text, '-', ''),'Published signal','Catalog review signal','human',$1,ARRAY['backend']::signal_area[],",
    "'problem','consequences','detection','recommendations','exceptions')",
    'RETURNING id,category::text AS category,"index"',
].join(' ');

const proposalSql = [
    'INSERT INTO signal_proposals(name,summary,source,category,areas,problem,consequences,detection,recommendations,exceptions)',
    "VALUES ('Proposed signal','Catalog review proposal','human',$1,ARRAY['backend']::signal_area[],",
    "'problem','consequences','detection','recommendations','exceptions') RETURNING id",
].join(' ');

test('SQL bootstrap includes both triggers, fresh-only guard, and no legacy backfill', () => {
    assert.match(bootstrapSql, /DO \$\$[\s\S]*?END;\s*\$\$;/);
    assert.match(bootstrapSql, /CREATE TRIGGER signals_allocate_index_before_insert/);
    assert.match(bootstrapSql, /CREATE TRIGGER signals_immutable_address_before_update/);
    assert.match(bootstrapSql, /bootstrap requires an empty signals table/);
    assert.doesNotMatch(bootstrapSql, /signal_identity_migration_map|old_id|new_id/);
});

test(
    'real Drizzle baseline + trigger bootstrap: UUIDs, all categories, concurrent allocation and immutable addresses',
    {
        skip: !connectionString,
    },
    async () =>
        withSchema(async (db, schema) => {
            // A fresh Drizzle-only schema MUST fail closed until its allocator is installed.
            await assert.rejects(db.query(publishSql, ['ARC']), /null value|not-null constraint/i);

            const categories = await db.query<{ enumlabel: string }>(
                'SELECT e.enumlabel FROM pg_enum e JOIN pg_type t ON t.oid=e.enumtypid ' +
                    "WHERE t.typname='signal_primary_category' AND t.typnamespace=current_schema()::regnamespace " +
                    'ORDER BY e.enumsortorder',
            );
            assert.deepEqual(
                categories.rows.map((row) => row.enumlabel),
                [...signalCategoryCodeValues],
            );
            await db.query(bootstrapSql);

            const second = new pg.Client({ connectionString });
            await second.connect();
            try {
                await second.query('SET search_path TO "' + schema + '", public');
                const [first, next] = await Promise.all([
                    db.query<{ id: string; index: number }>(publishSql, ['ARC']),
                    second.query<{ id: string; index: number }>(publishSql, ['ARC']),
                ]);
                const rows = [first.rows[0]!, next.rows[0]!];
                assert.deepEqual(rows.map((row) => row.index).sort(), [1, 2]);
                assert.notEqual(rows[0]!.id, rows[1]!.id);
                assert.ok(
                    rows.every((row) =>
                        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(row.id),
                    ),
                );
                assert.equal((await db.query<{ index: number }>(publishSql, ['SEC'])).rows[0]!.index, 1);

                await assert.rejects(
                    db.query(
                        'INSERT INTO signals(slug,name,summary,source,category,areas,problem,consequences,detection,recommendations,exceptions,"index") ' +
                            "VALUES ('manual-test','Manual','Manual','human','ARC',ARRAY['backend']::signal_area[],'p','c','d','r','e',10)",
                    ),
                    /database-owned|must not be supplied/i,
                );
                await assert.rejects(db.query(publishSql, ['INVALID']));
                await assert.rejects(db.query('UPDATE signals SET "index"=99 WHERE id=$1', [rows[0]!.id]));
                await assert.rejects(db.query('UPDATE signals SET id=gen_random_uuid() WHERE id=$1', [rows[0]!.id]));
                await assert.rejects(db.query("UPDATE signals SET category='SEC' WHERE id=$1", [rows[0]!.id]));

                await db.query('DELETE FROM signals WHERE id=$1', [rows[0]!.id]);
                assert.equal((await db.query<{ index: number }>(publishSql, ['ARC'])).rows[0]!.index, 3);
                await db.query('BEGIN');
                await db.query(publishSql, ['ARC']);
                await db.query('ROLLBACK');
                assert.equal((await db.query<{ index: number }>(publishSql, ['ARC'])).rows[0]!.index, 4);
                await db.query("UPDATE signal_category_counters SET last_index=2147483647 WHERE category='ARC'");
                await assert.rejects(db.query(publishSql, ['ARC']), /exhausted/);
            } finally {
                await second.end();
            }
        }),
);

test(
    'real Drizzle baseline: publication UUID references, proposals, reviews, statistics and sets',
    {
        skip: !connectionString,
    },
    async () =>
        withSchema(async (db) => {
            await db.query(bootstrapSql);
            const proposal = await db.query<{ id: string }>(proposalSql, ['ARC']);
            const counter = await db.query('SELECT * FROM signal_category_counters');
            assert.equal(counter.rowCount, 0, 'unpublished proposals do not allocate an index');

            const published = await db.query<{ id: string; index: number }>(publishSql, ['ARC']);
            const id = published.rows[0]!.id;
            assert.equal(published.rows[0]!.index, 1);
            // Current checks MUST pin a concrete immutable issued revision.
            const [revision] = (
                await db.query<{ id: string }>(
                    "INSERT INTO signal_revisions(signal_id,revision_number,content) VALUES($1,1,'{}'::jsonb) RETURNING id",
                    [id],
                )
            ).rows;
            assert.ok(revision);

            const user = await db.query<{ id: string }>(
                "INSERT INTO users(auth_issuer,auth_subject) VALUES('test','sample') RETURNING id",
            );
            const session = await db.query<{ id: string }>(
                "INSERT INTO review_sessions(user_id,selection_snapshot) VALUES ($1,'{}'::jsonb) RETURNING id",
                [user.rows[0]!.id],
            );
            // Review checks belong to a delivery, and deliveries belong to the logical review.
            const delivery = await db.query<{ id: string }>(
                'INSERT INTO signal_deliveries(review_session_id,idempotency_key,issuance_fingerprint) ' +
                    'VALUES($1,$2,$3) RETURNING id',
                [session.rows[0]!.id, randomUUID(), 'a'.repeat(64)],
            );
            await db.query(
                'INSERT INTO review_checks(signal_delivery_id,signal_id,signal_revision_id) VALUES($1,$2,$3)',
                [delivery.rows[0]!.id, id, revision.id],
            );
            await db.query(
                "INSERT INTO signal_statistics(signal_id,parameter,value,count) VALUES($1,'delivery','served',1)",
                [id],
            );
            const set = await db.query<{ id: string }>(
                "INSERT INTO signal_sets(slug,name) VALUES('sample-set','Sample set') RETURNING id",
            );
            await db.query('INSERT INTO signal_set_members(set_id,signal_id) VALUES($1,$2)', [set.rows[0]!.id, id]);
            const [source] = (
                await db.query<{ id: string }>('INSERT INTO sources(type,title,url) VALUES($1,$2,$3) RETURNING id', [
                    'book',
                    'Sample Book',
                    'https://example.org/sample-book',
                ])
            ).rows;
            await db.query('UPDATE signal_sets SET source_id=$1 WHERE id=$2', [source.id, set.rows[0]!.id]);
            await db.query(
                "UPDATE signal_proposals SET status='approved',reviewed_at=now(),approved_signal_id=$1 WHERE id=$2",
                [id, proposal.rows[0]!.id],
            );
            const result = await db.query(
                'SELECT (SELECT signal_id FROM review_checks) AS reviewed, ' +
                    '(SELECT signal_id FROM signal_statistics) AS counted, ' +
                    '(SELECT approved_signal_id FROM signal_proposals) AS approved, ' +
                    '(SELECT signal_id FROM signal_set_members) AS member',
            );
            assert.deepEqual(Object.values(result.rows[0]!), [id, id, id, id]);
            await assert.rejects(
                db.query('INSERT INTO review_checks(signal_delivery_id,signal_id,signal_revision_id) VALUES($1,$2,$3)', [
                    delivery.rows[0]!.id,
                    '11111111-1111-4111-8111-111111111111',
                    revision.id,
                ]),
                /foreign key/i,
            );
            await assert.rejects(db.query(bootstrapSql), /empty signals table/);
        }),
);

test(
    'real Drizzle baseline: UUID source links and multiple set memberships',
    {
        skip: !connectionString,
    },
    async () =>
        withSchema(async (db) => {
            await db.query(bootstrapSql);
            const sets = await db.query<{ id: string }>(
                "INSERT INTO signal_sets(slug,name) VALUES ('first-set','First'),('second-set','Second') RETURNING id",
            );
            const [firstSet, secondSet] = sets.rows.map((row) => row.id);
            assert.equal(sets.rows.length, 2);
            assert.notEqual(firstSet, secondSet);
            assert.match(firstSet!, /^[a-f0-9-]{36}$/i);
            await assert.rejects(
                db.query("INSERT INTO signal_sets(slug,name) VALUES ('first-set','Duplicate')"),
                /duplicate key/i,
            );
            await assert.rejects(
                db.query("INSERT INTO signal_sets(slug,name) VALUES ('Bad Slug','Invalid')"),
                /check constraint/i,
            );

            const signal = (await db.query<{ id: string }>(publishSql, ['ARC'])).rows[0]!.id;
            const slug = (await db.query<{ slug: string }>('SELECT slug FROM signals WHERE id=$1', [signal])).rows[0]!
                .slug;
            await assert.rejects(
                db.query(
                    'INSERT INTO signals(slug,name,summary,source,category,areas,problem,consequences,detection,recommendations,exceptions) ' +
                        "VALUES ($1,'Duplicate','D','human','ARC',ARRAY['backend']::signal_area[],'p','c','d','r','e')",
                    [slug],
                ),
                /duplicate key/i,
            );
            await db.query('INSERT INTO signal_set_members(set_id,signal_id) VALUES($1,$3),($2,$3)', [
                firstSet,
                secondSet,
                signal,
            ]);
            assert.equal((await db.query('SELECT * FROM signal_set_members')).rowCount, 2);
            await assert.rejects(
                db.query('INSERT INTO signal_set_members(set_id,signal_id) VALUES($1,$2)', [firstSet, signal]),
                /duplicate key/i,
            );
            await assert.rejects(
                db.query('INSERT INTO signal_set_members(set_id,signal_id) VALUES($1,$2)', [
                    '11111111-1111-4111-8111-111111111111',
                    signal,
                ]),
                /foreign key/i,
            );

            // A canonical Source belongs to a set without its own Books table.
            const source = await db.query<{ id: string }>(
                'INSERT INTO sources(type,title,url) VALUES($1,$2,$3) RETURNING id',
                ['book', 'Book', 'https://example.org/book'],
            );
            assert.match(source.rows[0]!.id, /^[a-f0-9-]{36}$/i);
            await db.query('UPDATE signal_sets SET source_id=$1 WHERE id=$2', [source.rows[0]!.id, firstSet]);
            await assert.rejects(
                db.query('INSERT INTO sources(type,title,url) VALUES($1,$2,$3)', [
                    'book',
                    'Duplicate URL',
                    'https://example.org/book',
                ]),
                /duplicate key/i,
            );
            await assert.rejects(
                db.query('INSERT INTO sources(type,title,url) VALUES($1,$2,$3)', [
                    'repository',
                    'Unsafe URL',
                    'javascript:alert(1)',
                ]),
                /check constraint/i,
            );
            await db.query('DELETE FROM signals WHERE id=$1', [signal]);
            assert.equal((await db.query('SELECT * FROM signal_set_members')).rowCount, 0);
            assert.equal((await db.query('SELECT * FROM signal_sets')).rowCount, 2);
        }),
);

/**
 * Migration smoke test on the REAL Drizzle baseline rather than synthetic tables:
 * simulate the deployed legacy column names on an isolated full schema, populate
 * both tables, apply the forward migration, then confirm values and constraints.
 */
test(
    'populated real Drizzle schema: both recommendations column renames are lossless',
    { skip: !connectionString },
    async () =>
        withSchema(async (db, schema) => {
            await db.query(bootstrapSql);
            // The current Drizzle baseline has the new shape. Recreate the exact
            // legacy column names without changing any other schema objects.
            await db.query('ALTER TABLE signals RENAME COLUMN recommendations TO remediation');
            await db.query('ALTER TABLE signal_proposals RENAME COLUMN recommendations TO remediation');
            const original = 'Verbatim original content: ① do not rewrite 🛠';
            const published = await db.query<{ id: string }>(
                'INSERT INTO signals(slug,name,summary,source,category,areas,problem,consequences,detection,remediation,exceptions) ' +
                    "VALUES ('migration-test-signal','Migration test signal','Summary','human','ARC'," +
                    "ARRAY['backend']::signal_area[],'Problem','Consequence','Detection',$1,'Exception') RETURNING id",
                [original],
            );
            const proposed = await db.query<{ id: string }>(
                'INSERT INTO signal_proposals(name,summary,source,category,areas,problem,consequences,detection,remediation,exceptions) ' +
                    "VALUES ('Migration test proposal','Summary','human','ARC'," +
                    "ARRAY['backend']::signal_area[],'Problem','Consequence','Detection',$1,'Exception') RETURNING id",
                [original],
            );
            const ids = [published.rows[0]!.id, proposed.rows[0]!.id];
            await db.query(
                readFileSync(new URL('../../scripts/migrateSignalRecommendations.sql', import.meta.url), 'utf8'),
            );
            for (const [table, id] of [
                ['signals', ids[0]],
                ['signal_proposals', ids[1]],
            ] as const) {
                const columns = await db.query<{ column_name: string; is_nullable: string }>(
                    'SELECT column_name, is_nullable FROM information_schema.columns ' +
                        'WHERE table_schema=$1 AND table_name=$2 AND column_name IN ($3,$4)',
                    [schema, table, 'recommendations', 'remediation'],
                );
                assert.deepEqual(columns.rows, [{ column_name: 'recommendations', is_nullable: 'NO' }]);
                const previous = await db.query<{ recommendations: string }>(
                    'SELECT recommendations FROM ' + table + ' WHERE id=$1',
                    [id],
                );
                assert.equal(previous.rows[0]!.recommendations, original);
                await db.query('UPDATE ' + table + ' SET recommendations=$1 WHERE id=$2', [original + ' updated', id]);
                const updated = await db.query<{ recommendations: string }>(
                    'SELECT recommendations FROM ' + table + ' WHERE id=$1',
                    [id],
                );
                assert.equal(updated.rows[0]!.recommendations, original + ' updated');
                await assert.rejects(
                    db.query('UPDATE ' + table + ' SET recommendations=NULL WHERE id=$1', [id]),
                    /null value|not-null constraint/i,
                );
                await assert.rejects(
                    db.query('SELECT remediation FROM ' + table + ' WHERE id=$1', [id]),
                    /column.*remediation.*does not exist/i,
                );
            }
            // The normal current-schema insert flow must work after migration.
            const inserted = await db.query<{ id: string }>(publishSql, ['SEC']);
            assert.ok(inserted.rows[0]!.id);
        }),
);
