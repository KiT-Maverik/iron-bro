import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import pg from 'pg';
import type { Client } from 'pg';

const connectionString = process.env.IRON_BRO_TEST_DATABASE_URL;
const migrationSql = (name: string) => readFileSync(new URL('../../scripts/' + name, import.meta.url), 'utf8');

/** Only an explicitly configured disposable database is touched. All objects are isolated. */
async function withSchema(run: (db: Client, schema: string) => Promise<void>) {
    const db = new pg.Client({ connectionString });
    const schema = 'signal_identity_test_' + randomUUID().replaceAll('-', '');
    await db.connect();
    try {
        await db.query('CREATE SCHEMA "' + schema + '"');
        await db.query('SET search_path TO "' + schema + '", public');
        await run(db, schema);
    } finally {
        // A failed migration leaves the explicit BEGIN transaction aborted.
        // Roll it back before removing the isolated schema.
        await db.query('ROLLBACK').catch(() => undefined);
        await db.query('SET search_path TO public');
        await db.query('DROP SCHEMA IF EXISTS "' + schema + '" CASCADE');
        await db.end();
    }
}

test('fresh schema: concurrent allocation, category isolation, immutable addresses', {
    skip: !connectionString,
}, async () => withSchema(async (db, schema) => {
    await db.query([
        "CREATE TYPE signal_primary_category AS ENUM ('ARC','SEC');",
        'CREATE TABLE signals (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), category signal_primary_category NOT NULL,',
        '"index" integer NOT NULL DEFAULT NULL, source text NOT NULL);',
        'CREATE UNIQUE INDEX signals_category_index_uq ON signals(category,"index");',
        'ALTER TABLE signals ADD CONSTRAINT signals_index_positive CHECK ("index">0);',
    ].join('\n'));
    await db.query(migrationSql('installSignalIndexAllocation.sql'));
    const second = new pg.Client({ connectionString });
    await second.connect();
    try {
        await second.query('SET search_path TO "' + schema + '", public');
        const insert = 'INSERT INTO signals(category,source) VALUES ($1,$2) RETURNING id, category, "index"';
        const [first, next] = await Promise.all([
            db.query<{ id: string; index: number }>(insert, ['ARC','human']),
            second.query<{ id: string; index: number }>(insert, ['ARC','human']),
        ]);
        const rows = [first.rows[0]!, next.rows[0]!];
        assert.deepEqual(rows.map((row) => row.index).sort(), [1, 2]);
        assert.notEqual(rows[0]!.id, rows[1]!.id);
        assert.ok(rows.every((row) => /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(row.id)));
        assert.equal((await db.query<{ index: number }>(insert, ['SEC','ai'])).rows[0]!.index, 1);
        for (const forcedIndex of [-1, 0, 2, 9]) {
            await assert.rejects(db.query(
                'INSERT INTO signals(category,source,"index") VALUES ($1,$2,$3)', ['ARC','ai',forcedIndex],
            ));
        }
        await assert.rejects(db.query(
            'INSERT INTO signals(category,source) VALUES ($1,$2)', ['INVALID','human'],
        ));
        await assert.rejects(db.query('UPDATE signals SET "index"=99 WHERE id=$1', [rows[0]!.id]));
        await assert.rejects(db.query("UPDATE signals SET category='SEC' WHERE id=$1", [rows[0]!.id]));
        await db.query('DELETE FROM signals WHERE id=$1', [rows[0]!.id]);
        assert.equal((await db.query<{ index: number }>(insert, ['ARC','ai'])).rows[0]!.index, 3);
        await db.query('BEGIN');
        await db.query(insert, ['ARC','human']); // tentative index 4
        await db.query('ROLLBACK');
        assert.equal((await db.query<{ index: number }>(insert, ['ARC','human'])).rows[0]!.index, 4,
            'rolled-back allocation must not advance a committed counter');
        await db.query("UPDATE signal_category_counters SET last_index=2147483647 WHERE category='ARC'");
        await assert.rejects(db.query(insert, ['ARC','human']), /exhausted/);
    } finally {
        await second.end();
    }
}));

test('legacy schema: atomic migration preserves IDs, references, memberships and counters', {
    skip: !connectionString,
}, async () => withSchema(async (db) => {
    await db.query([
        "CREATE TYPE signal_primary_category AS ENUM ('architecture','security');",
        'CREATE TABLE signals (id text PRIMARY KEY,category signal_primary_category NOT NULL,source text NOT NULL,created_at timestamptz NOT NULL);',
        'CREATE TABLE signal_proposals (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), category signal_primary_category NOT NULL,',
        'status text NOT NULL, reviewed_at timestamptz, approved_signal_id text REFERENCES signals(id));',
        'CREATE TABLE review_checks (id uuid PRIMARY KEY DEFAULT gen_random_uuid(),review_session_id uuid NOT NULL,signal_id text NOT NULL REFERENCES signals(id));',
        'CREATE UNIQUE INDEX review_checks_session_signal_uq ON review_checks(review_session_id,signal_id);',
        'CREATE TABLE signal_statistics (signal_id text NOT NULL REFERENCES signals(id) ON DELETE CASCADE,',
        'parameter text NOT NULL,value text NOT NULL,count bigint NOT NULL DEFAULT 0,',
        'CONSTRAINT signal_statistics_pk PRIMARY KEY(signal_id,parameter,value));',
        'CREATE TABLE signal_sets (id text PRIMARY KEY, signal_ids text[] NOT NULL DEFAULT ARRAY[]::text[]);',
        'CREATE MATERIALIZED VIEW signal_source_counts AS SELECT source,count(id)::integer AS signals_count FROM signals GROUP BY source;',
        "INSERT INTO signals VALUES ('AR-002','architecture','human','2026-01-02'),",
        "('AR-001','architecture','human','2026-01-01'),('SE-018','security','human','2026-01-01');",
        "INSERT INTO review_checks(review_session_id,signal_id) VALUES ('11111111-1111-4111-8111-111111111111','AR-001');",
        "INSERT INTO signal_statistics VALUES ('SE-018','delivery','served',10);",
        "INSERT INTO signal_proposals(category,status,reviewed_at,approved_signal_id) VALUES ('architecture','approved',now(),'AR-002');",
        "INSERT INTO signal_sets VALUES ('mixed', ARRAY['AR-002','SE-018','AR-001']::text[]);",
    ].join('\n'));
    await db.query(migrationSql('migrateSignalIdentityLegacy.sql'));
    const m = await db.query<{ old_id: string; new_id: string }>('SELECT old_id,new_id FROM signal_identity_migration_map');
    assert.equal(m.rowCount, 3);
    const ids = new Map(m.rows.map((row) => [row.old_id, row.new_id]));
    for (const original of ['AR-001','AR-002','SE-018']) assert.ok(ids.get(original));
    const signals = await db.query<{ id: string; category: string; index: number }>(
        'SELECT id,category::text,"index" FROM signals ORDER BY category,"index"',
    );
    assert.deepEqual(signals.rows.map((row) => [row.category,row.index]),
        [['ARC',1],['ARC',2],['SEC',1]]);
    assert.deepEqual(signals.rows.map((row) => row.id),
        [ids.get('AR-001'),ids.get('AR-002'),ids.get('SE-018')]);
    const checks = await db.query('SELECT signal_id FROM review_checks');
    assert.equal(checks.rows[0]!.signal_id, ids.get('AR-001'));
    const stats = await db.query('SELECT signal_id,count FROM signal_statistics');
    assert.equal(stats.rows[0]!.signal_id, ids.get('SE-018'));
    assert.equal(Number(stats.rows[0]!.count), 10);
    const proposal = await db.query('SELECT category::text,approved_signal_id FROM signal_proposals');
    assert.equal(proposal.rows[0]!.category, 'ARC');
    assert.equal(proposal.rows[0]!.approved_signal_id, ids.get('AR-002'));
    const set = await db.query<{ signal_ids: string[] }>('SELECT signal_ids FROM signal_sets');
    assert.deepEqual(set.rows[0]!.signal_ids,
        [ids.get('AR-002'),ids.get('SE-018'),ids.get('AR-001')]);
    const newSignal = await db.query<{ index: number }>(
        "INSERT INTO signals(category,source,created_at) VALUES ('ARC','ai',now()) RETURNING \"index\"",
    );
    assert.equal(newSignal.rows[0]!.index, 3);
    const proposalDraft = await db.query<{ id: string }>(
        "INSERT INTO signal_proposals(category,status) VALUES ('SEC','pending') RETURNING id",
    );
    const beforeApproval = await db.query<{ last_index: string }>(
        "SELECT last_index FROM signal_category_counters WHERE category='SEC'",
    );
    assert.equal(Number(beforeApproval.rows[0]!.last_index), 1,
        'creating a proposal must not allocate a published signal index');
    const published = await db.query<{ id: string; index: number }>(
        "INSERT INTO signals(category,source,created_at) VALUES ('SEC','ai',now()) RETURNING id,\"index\"",
    );
    assert.equal(published.rows[0]!.index, 2);
    await db.query(
        "UPDATE signal_proposals SET status='approved',reviewed_at=now(),approved_signal_id=$1 WHERE id=$2",
        [published.rows[0]!.id, proposalDraft.rows[0]!.id],
    );
    const approved = await db.query('SELECT approved_signal_id FROM signal_proposals WHERE id=$1',
        [proposalDraft.rows[0]!.id]);
    assert.equal(approved.rows[0]!.approved_signal_id, published.rows[0]!.id);
    await assert.rejects(db.query(migrationSql('migrateSignalIdentityLegacy.sql')));
}));

test('legacy migration covers all thirteen category slugs without fallback mapping', {
    skip: !connectionString,
}, async () => withSchema(async (db) => {
    const categories = [
        ['ai-engineering','AIE'], ['architecture','ARC'], ['code-quality','CDQ'],
        ['maintainability','MNT'], ['correctness','CRS'], ['security','SEC'],
        ['performance','PRF'], ['reliability','RLB'], ['test-quality','TST'],
        ['accessibility','ALY'], ['user-experience','UXP'], ['observability','OBS'],
        ['engineering-efficiency','EFC'],
    ] as const;
    const legacyValues = categories.map(([slug]) => "'" + slug + "'").join(',');
    await db.query('CREATE TYPE signal_primary_category AS ENUM (' + legacyValues + ')');
    await db.query([
        'CREATE TABLE signals(id text PRIMARY KEY,category signal_primary_category NOT NULL,',
        'source text NOT NULL,created_at timestamptz NOT NULL DEFAULT now());',
        'CREATE TABLE signal_proposals(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),',
        'category signal_primary_category NOT NULL,status text NOT NULL,reviewed_at timestamptz,approved_signal_id text REFERENCES signals(id));',
        'CREATE TABLE review_checks(review_session_id uuid NOT NULL,signal_id text NOT NULL REFERENCES signals(id));',
        'CREATE TABLE signal_statistics(signal_id text NOT NULL REFERENCES signals(id),parameter text NOT NULL,value text NOT NULL);',
        'CREATE TABLE signal_sets(id text PRIMARY KEY,signal_ids text[] NOT NULL DEFAULT ARRAY[]::text[]);',
    ].join('\n'));
    for (const [slug, code] of categories) {
        await db.query('INSERT INTO signals(id,category,source) VALUES ($1,$2,$3)',
            ['legacy-' + code, slug, 'human']);
    }
    await db.query(migrationSql('migrateSignalIdentityLegacy.sql'));
    const migrated = await db.query<{ category: string; index: number }>(
        'SELECT category::text,"index" FROM signals ORDER BY category',
    );
    assert.equal(migrated.rowCount, 13);
    assert.deepEqual(migrated.rows.map((row) => row.category).sort(),
        categories.map(([,code]) => code).sort());
    assert.ok(migrated.rows.every((row) => row.index === 1));
    const proposals = await db.query<{ categories: string[] }>(
        "SELECT enum_range(NULL::signal_primary_category)::text[] AS categories",
    );
    assert.equal(proposals.rows[0]!.categories.length, 13);
}));
