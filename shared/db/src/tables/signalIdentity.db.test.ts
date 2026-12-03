import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import pg from 'pg';
import type { Client } from 'pg';

const connectionString = process.env.IRON_BRO_TEST_DATABASE_URL;
const bootstrapSql = readFileSync(new URL('../../scripts/installSignalIndexAllocation.sql', import.meta.url), 'utf8');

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
        // A failed bootstrap or explicit test transaction can leave the connection aborted.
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
        'CREATE TABLE signals (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), slug text UNIQUE NOT NULL DEFAULT md5(gen_random_uuid()::text), category signal_primary_category NOT NULL,',
        '"index" integer NOT NULL DEFAULT NULL, source text NOT NULL);',
        'CREATE UNIQUE INDEX signals_category_index_uq ON signals(category,"index");',
        'ALTER TABLE signals ADD CONSTRAINT signals_index_positive CHECK ("index">0);',
    ].join('\n'));
    await db.query(bootstrapSql);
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


test('fresh contract: published UUIDs are referenced without converting legacy IDs', {
    skip: !connectionString,
}, async () => withSchema(async (db) => {
    await db.query([
        "CREATE TYPE signal_primary_category AS ENUM ('ARC','SEC');",
        'CREATE TABLE signals (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), slug text UNIQUE NOT NULL DEFAULT md5(gen_random_uuid()::text),',
        'category signal_primary_category NOT NULL, "index" integer NOT NULL DEFAULT NULL);',
        'CREATE UNIQUE INDEX signals_category_index_uq ON signals(category, "index");',
        'ALTER TABLE signals ADD CONSTRAINT signals_index_positive CHECK ("index" > 0);',
        'CREATE TABLE signal_proposals (id uuid PRIMARY KEY DEFAULT gen_random_uuid(),',
        'category signal_primary_category NOT NULL, approved_signal_id uuid REFERENCES signals(id));',
        'CREATE TABLE review_checks (id uuid PRIMARY KEY DEFAULT gen_random_uuid(),',
        'signal_id uuid NOT NULL REFERENCES signals(id));',
        'CREATE TABLE signal_statistics (signal_id uuid NOT NULL REFERENCES signals(id),',
        'parameter text NOT NULL, PRIMARY KEY (signal_id, parameter));',
        'CREATE TABLE signal_sets (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), slug text NOT NULL UNIQUE);',
        'CREATE TABLE signal_set_members (set_id uuid NOT NULL REFERENCES signal_sets(id),',
        'signal_id uuid NOT NULL REFERENCES signals(id), PRIMARY KEY (set_id, signal_id));',
    ].join('\n'));
    await db.query(bootstrapSql);
    const draft = await db.query<{ id: string }>(
        "INSERT INTO signal_proposals(category) VALUES ('ARC') RETURNING id",
    );
    const draftIndex = await db.query('SELECT last_index FROM signal_category_counters');
    assert.equal(draftIndex.rowCount, 0, 'proposals cannot consume published indices');
    const inserted = await db.query<{ id: string; index: number }>(
        "INSERT INTO signals(category) VALUES ('ARC') RETURNING id, \"index\"",
    );
    assert.equal(inserted.rows[0]!.index, 1);
    const id = inserted.rows[0]!.id;
    await db.query('INSERT INTO review_checks(signal_id) VALUES ($1)', [id]);
    await db.query('INSERT INTO signal_statistics(signal_id, parameter) VALUES ($1, $2)',
        [id, 'delivery']);
    const set = await db.query<{ id: string }>(
        'INSERT INTO signal_sets(slug) VALUES ($1) RETURNING id', ['sample-set']);
    await db.query('INSERT INTO signal_set_members(set_id, signal_id) VALUES ($1,$2)',
        [set.rows[0]!.id, id]);
    await assert.rejects(db.query('INSERT INTO signal_set_members(set_id, signal_id) VALUES ($1,$2)',
        [set.rows[0]!.id, id]), /duplicate key/);
    await db.query('UPDATE signal_proposals SET approved_signal_id=$1 WHERE id=$2',
        [id, draft.rows[0]!.id]);
    const result = await db.query(
        'SELECT (SELECT signal_id FROM review_checks) AS reviewed, ' +
        '(SELECT signal_id FROM signal_statistics) AS counted, ' +
        '(SELECT approved_signal_id FROM signal_proposals) AS approved, ' +
        '(SELECT signal_id FROM signal_set_members) AS member',
    );
    assert.deepEqual(Object.values(result.rows[0]!), [id, id, id, id]);
    await assert.rejects(db.query('INSERT INTO review_checks(signal_id) VALUES ($1)',
        ['11111111-1111-4111-8111-111111111111']), /foreign key/);
    await assert.rejects(db.query(bootstrapSql), /empty signals table/);
}));
