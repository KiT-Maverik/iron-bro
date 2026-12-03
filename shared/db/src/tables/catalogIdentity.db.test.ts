import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';
import pg from 'pg';

const connectionString = process.env.IRON_BRO_TEST_DATABASE_URL;

test('fresh database: independent unique slugs, DB UUIDs and many-to-many FK integrity', {
    skip: !connectionString,
}, async () => {
    const db = new pg.Client({ connectionString });
    const schema = 'catalog_identity_test_' + randomUUID().replaceAll('-', '');
    await db.connect();
    try {
        await db.query('CREATE SCHEMA "' + schema + '"');
        await db.query('SET search_path TO "' + schema + '", public');
        await db.query(`
            CREATE TABLE signals (
                id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
                slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
            );
            CREATE TABLE signal_sets (
                id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
                slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
                name text NOT NULL
            );
            CREATE TABLE books (
                id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
                slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
                signal_set_id uuid NOT NULL UNIQUE REFERENCES signal_sets(id)
            );
            CREATE TABLE signal_set_members (
                set_id uuid NOT NULL REFERENCES signal_sets(id) ON DELETE CASCADE,
                signal_id uuid NOT NULL REFERENCES signals(id) ON DELETE CASCADE,
                PRIMARY KEY (set_id, signal_id)
            );
        `);
        const created = await db.query<{ id: string }>(
            "INSERT INTO signal_sets(slug,name) VALUES ('set-one','One'),('set-two','Two') RETURNING id",
        );
        assert.equal(created.rows.length, 2);
        const [setOne, setTwo] = created.rows.map((r) => r.id);
        assert.notEqual(setOne, setTwo);
        assert.ok(created.rows.every((r) => /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(r.id)));

        const signal = (await db.query<{ id: string }>(
            "INSERT INTO signals(slug) VALUES ('shared-slug') RETURNING id",
        )).rows[0]!.id;
        await db.query('INSERT INTO signal_set_members(set_id,signal_id) VALUES ($1,$3),($2,$3)',
            [setOne, setTwo, signal]);
        assert.equal((await db.query('SELECT * FROM signal_set_members')).rowCount, 2);
        await assert.rejects(db.query('INSERT INTO signal_set_members(set_id,signal_id) VALUES ($1,$2)',
            [setOne, signal]), /duplicate key/);
        await assert.rejects(db.query('INSERT INTO signal_set_members(set_id,signal_id) VALUES ($1,$2)',
            ['11111111-1111-4111-8111-111111111111', signal]), /foreign key/);
        await assert.rejects(db.query("INSERT INTO signal_sets(slug,name) VALUES ('set-one','Duplicate')"),
            /duplicate key/);
        await assert.rejects(db.query("INSERT INTO signals(slug) VALUES ('shared-slug')"), /duplicate key/);
        await assert.rejects(db.query("INSERT INTO signals(slug) VALUES ('Invalid Slug')"), /check constraint/);

        // A slug may be reused across tables; uniqueness is not global.
        await db.query('INSERT INTO books(slug,signal_set_id) VALUES ($1,$2)', ['set-one', setOne]);
        await assert.rejects(db.query('INSERT INTO books(slug,signal_set_id) VALUES ($1,$2)',
            ['set-one', setTwo]), /duplicate key/);

        const replay = await db.query<{ id: string }>(
            "INSERT INTO signal_sets(slug,name) VALUES ('set-one','Updated') " +
            'ON CONFLICT(slug) DO UPDATE SET name = EXCLUDED.name RETURNING id',
        );
        assert.equal(replay.rows[0]!.id, setOne, 'idempotent slug upsert keeps DB identity');
        assert.equal((await db.query('SELECT count(*)::int AS total FROM signal_sets')).rows[0]!.total, 2);
    } finally {
        await db.query('ROLLBACK').catch(() => undefined);
        await db.query('SET search_path TO public').catch(() => undefined);
        await db.query('DROP SCHEMA IF EXISTS "' + schema + '" CASCADE').catch(() => undefined);
        await db.end();
    }
});
