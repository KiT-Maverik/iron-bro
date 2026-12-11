import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import pg from 'pg';

const { Client } = pg;
const connectionString = process.env.BOOK_MIGRATION_TEST_DATABASE_URL;
if (!connectionString) {
    throw new Error('BOOK_MIGRATION_TEST_DATABASE_URL is required; use a disposable PostgreSQL database');
}

const upgrade = await readFile(new URL('./migrateBookMinimalReferences.sql', import.meta.url), 'utf8');
const SET_A = '11111111-1111-4111-8111-111111111111';
const SET_B = '22222222-2222-4222-8222-222222222222';
const SIGNAL = '33333333-3333-4333-8333-333333333333';
const BOOK = '44444444-4444-4444-8444-444444444444';

async function withLegacySchema(run) {
    const client = new Client({ connectionString });
    await client.connect();
    const schema = 'book_upgrade_' + randomUUID().replaceAll('-', '');
    try {
        await client.query('CREATE SCHEMA "' + schema + '"');
        await client.query('SET search_path TO "' + schema + '"');
        await client.query('CREATE TABLE signals (id uuid PRIMARY KEY)');
        await client.query('CREATE TABLE signal_sets (id uuid PRIMARY KEY)');
        await client.query(
            'CREATE TABLE signal_set_members (set_id uuid NOT NULL REFERENCES signal_sets(id), ' +
                'signal_id uuid NOT NULL REFERENCES signals(id), PRIMARY KEY(set_id,signal_id))',
        );
        await client.query(
            'CREATE TABLE books (' +
                'id uuid PRIMARY KEY, slug text NOT NULL UNIQUE, title text NOT NULL, ' +
                'subtitle text, description text NOT NULL, authors text[] NOT NULL, author_description text, ' +
                'cover_url text, url text, isbn text, publication_year integer, ' +
                'signal_set_id uuid NOT NULL UNIQUE REFERENCES signal_sets(id) ON DELETE RESTRICT, ' +
                'created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), ' +
                'CONSTRAINT books_title_nonempty CHECK (length(btrim(title)) > 0), ' +
                "CONSTRAINT books_slug_format CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), " +
                'CONSTRAINT books_description_nonempty CHECK (length(btrim(description)) > 0), ' +
                'CONSTRAINT books_authors_nonempty CHECK (cardinality(authors) > 0), ' +
                'CONSTRAINT books_publication_year_valid CHECK (publication_year IS NULL OR publication_year BETWEEN 1 AND 9999))',
        );
        await client.query('INSERT INTO signal_sets (id) VALUES ($1), ($2)', [SET_A, SET_B]);
        await client.query('INSERT INTO signals (id) VALUES ($1)', [SIGNAL]);
        await client.query('INSERT INTO signal_set_members (set_id, signal_id) VALUES ($1, $2)', [SET_A, SIGNAL]);
        await client.query(
            'INSERT INTO books (id, slug, title, description, authors, url, signal_set_id) ' +
                'VALUES ($1, $2, $3, $4, $5, $6, $7)',
            [BOOK, 'legacy-book', 'Book', 'Legacy description', ['Author'], 'https://example.org/book', SET_A],
        );
        await run(client);
    } finally {
        try {
            await client.query('ROLLBACK');
            await client.query('SET search_path TO public');
            await client.query('DROP SCHEMA IF EXISTS "' + schema + '" CASCADE');
        } finally {
            await client.end();
        }
    }
}

async function columns(client) {
    const result = await client.query(
        'SELECT column_name FROM information_schema.columns WHERE table_schema = current_schema() ' +
            "AND table_name = 'books' ORDER BY column_name",
    );
    return result.rows.map((row) => row.column_name);
}

async function snapshot(client) {
    const books = await client.query('SELECT id, title, url, signal_set_id FROM books ORDER BY id');
    const members = await client.query('SELECT set_id, signal_id FROM signal_set_members ORDER BY set_id');
    const sets = await client.query('SELECT id FROM signal_sets ORDER BY id');
    const signals = await client.query('SELECT id FROM signals ORDER BY id');
    return { books: books.rows, members: members.rows, sets: sets.rows, signals: signals.rows };
}

test('migrating the actual SQL retains UUID identities and normalized set membership', async () => {
    await withLegacySchema(async (client) => {
        const before = await snapshot(client);
        assert.equal((await columns(client)).length, 14);
        await client.query(upgrade);
        assert.deepEqual(await columns(client), ['id', 'signal_set_id', 'title', 'url']);
        assert.deepEqual(await snapshot(client), before);
        await assert.rejects(
            client.query('INSERT INTO books (id, title, url, signal_set_id) VALUES (gen_random_uuid(), $1, $2, $3)', [
                'Unsafe',
                'javascript:alert(1)',
                SET_B,
            ]),
            { code: '23514' },
        );
        await assert.rejects(
            client.query('INSERT INTO books (id, title, url, signal_set_id) VALUES (gen_random_uuid(), $1, $2, $3)', [
                'Missing host',
                'https://?x',
                SET_B,
            ]),
            { code: '23514' },
        );
        await assert.rejects(
            client.query('INSERT INTO books (id, title, url, signal_set_id) VALUES (gen_random_uuid(), $1, $2, $3)', [
                'No set',
                'https://example.org/book',
                '99999999-9999-4999-8999-999999999999',
            ]),
            { code: '23503' },
        );
        await assert.rejects(
            client.query('INSERT INTO books (id, title, url, signal_set_id) VALUES (gen_random_uuid(), $1, $2, $3)', [
                'Duplicate set',
                'https://example.org/another',
                SET_A,
            ]),
            { code: '23505' },
        );
    });
});

for (const invalid of [null, 'https://?x', 'ftp://example.org/book']) {
    test('invalid legacy URL leaves all data and columns intact: ' + String(invalid), async () => {
        await withLegacySchema(async (client) => {
            await client.query('UPDATE books SET url = $1', [invalid]);
            const original = await snapshot(client);
            const oldColumns = await columns(client);
            await assert.rejects(client.query(upgrade), /books contains missing or invalid HTTP\(S\) URLs/);
            await client.query('ROLLBACK');
            assert.deepEqual(await columns(client), oldColumns);
            assert.deepEqual(await snapshot(client), original);
        });
    });
}

test('late DDL failure rolls back preceding DROP CONSTRAINT steps', async () => {
    await withLegacySchema(async (client) => {
        await client.query('CREATE VIEW legacy_book_authors AS SELECT id, authors FROM books');
        const old = await snapshot(client);
        const oldColumns = await columns(client);
        await assert.rejects(client.query(upgrade), { code: '2BP01' });
        await client.query('ROLLBACK');
        assert.deepEqual(await snapshot(client), old);
        assert.deepEqual(await columns(client), oldColumns);
        const checks = await client.query("SELECT conname FROM pg_constraint WHERE conrelid = 'books'::regclass");
        assert.ok(checks.rows.some((row) => row.conname === 'books_authors_nonempty'));
    });
});
