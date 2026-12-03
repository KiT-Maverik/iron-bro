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
        const migrations = readdirSync(out).filter((name) => name.endsWith('.sql')).sort();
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
    'INSERT INTO signals(name,summary,source,category,areas,problem,consequences,detection,remediation,exceptions)',
    "VALUES ('Published signal','Catalog review signal','human',$1,ARRAY['backend']::signal_area[],",
    "'problem','consequences','detection','remediation','exceptions')",
    'RETURNING id,category::text AS category,"index"',
].join(' ');

const proposalSql = [
    'INSERT INTO signal_proposals(name,summary,source,category,areas,problem,consequences,detection,remediation,exceptions)',
    "VALUES ('Proposed signal','Catalog review proposal','human',$1,ARRAY['backend']::signal_area[],",
    "'problem','consequences','detection','remediation','exceptions') RETURNING id",
].join(' ');

test('SQL bootstrap includes both triggers, fresh-only guard, and no legacy backfill', () => {
    assert.match(bootstrapSql, /DO \$\$[\s\S]*?END;\s*\$\$;/);
    assert.match(bootstrapSql, /CREATE TRIGGER signals_allocate_index_before_insert/);
    assert.match(bootstrapSql, /CREATE TRIGGER signals_immutable_address_before_update/);
    assert.match(bootstrapSql, /bootstrap requires an empty signals table/);
    assert.doesNotMatch(bootstrapSql, /signal_identity_migration_map|old_id|new_id/);
});

test('real Drizzle baseline + trigger bootstrap: UUIDs, all categories, concurrent allocation and immutable addresses', {
    skip: !connectionString,
}, async () => withSchema(async (db, schema) => {
    // A fresh Drizzle-only schema MUST fail closed until its allocator is installed.
    await assert.rejects(db.query(publishSql, ['ARC']), /null value|not-null constraint/i);

    const categories = await db.query<{ enumlabel: string }>(
        "SELECT e.enumlabel FROM pg_enum e JOIN pg_type t ON t.oid=e.enumtypid " +
        "WHERE t.typname='signal_primary_category' AND t.typnamespace=current_schema()::regnamespace " +
        'ORDER BY e.enumsortorder',
    );
    assert.deepEqual(categories.rows.map((row) => row.enumlabel), [...signalCategoryCodeValues]);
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
        assert.ok(rows.every((row) => /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(row.id)));
        assert.equal((await db.query<{ index: number }>(publishSql, ['SEC'])).rows[0]!.index, 1);

        await assert.rejects(db.query(
            'INSERT INTO signals(name,summary,source,category,areas,problem,consequences,detection,remediation,exceptions,"index") ' +
            "VALUES ('Manual','Manual','human','ARC',ARRAY['backend']::signal_area[],'p','c','d','r','e',10)",
        ), /database-owned|must not be supplied/i);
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
}));

test('real Drizzle baseline: publication UUID references, proposals, reviews, statistics and sets', {
    skip: !connectionString,
}, async () => withSchema(async (db) => {
    await db.query(bootstrapSql);
    const proposal = await db.query<{ id: string }>(proposalSql, ['ARC']);
    const counter = await db.query('SELECT * FROM signal_category_counters');
    assert.equal(counter.rowCount, 0, 'unpublished proposals do not allocate an index');

    const published = await db.query<{ id: string; index: number }>(publishSql, ['ARC']);
    const id = published.rows[0]!.id;
    assert.equal(published.rows[0]!.index, 1);
    const user = await db.query<{ id: string }>(
        "INSERT INTO users(auth_issuer,auth_subject) VALUES('test','sample') RETURNING id",
    );
    const session = await db.query<{ id: string }>(
        'INSERT INTO review_sessions(user_id) VALUES ($1) RETURNING id', [user.rows[0]!.id],
    );
    await db.query('INSERT INTO review_checks(review_session_id,signal_id) VALUES($1,$2)',
        [session.rows[0]!.id, id]);
    await db.query(
        "INSERT INTO signal_statistics(signal_id,parameter,value,count) VALUES($1,'delivery','served',1)",
        [id],
    );
    await db.query('INSERT INTO signal_sets(id,name,signal_ids) VALUES($1,$2,ARRAY[$3]::uuid[])',
        ['sample-set', 'Sample set', id]);
    await db.query("UPDATE signal_proposals SET status='approved',reviewed_at=now(),approved_signal_id=$1 WHERE id=$2",
        [id, proposal.rows[0]!.id]);
    const result = await db.query(
        'SELECT (SELECT signal_id FROM review_checks) AS reviewed, ' +
        '(SELECT signal_id FROM signal_statistics) AS counted, ' +
        '(SELECT approved_signal_id FROM signal_proposals) AS approved, ' +
        '(SELECT signal_ids[1] FROM signal_sets) AS member',
    );
    assert.deepEqual(Object.values(result.rows[0]!), [id, id, id, id]);
    await assert.rejects(db.query(
        'INSERT INTO review_checks(review_session_id,signal_id) VALUES($1,$2)',
        [session.rows[0]!.id, '11111111-1111-4111-8111-111111111111'],
    ), /foreign key/i);
    await assert.rejects(db.query(bootstrapSql), /empty signals table/);
}));
