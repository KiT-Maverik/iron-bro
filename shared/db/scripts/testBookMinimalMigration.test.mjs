import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import pg from 'pg';

const { Client } = pg;
const connectionString = process.env.BOOK_MIGRATION_TEST_DATABASE_URL;
if (!connectionString) {
    throw new Error(
        'BOOK_MIGRATION_TEST_DATABASE_URL is required; run this test against a disposable PostgreSQL database',
    );
}

// Execute the actual historical and upgrade SQL files, not SQL duplicated in test code.
const legacyMigration = await readFile(new URL('./migrateBooksLibrary.sql', import.meta.url), 'utf8');
const bookUpgrade = await readFile(new URL('./migrateBookMinimalReferences.sql', import.meta.url), 'utf8');
const BOOK_A = '11111111-1111-4111-8111-111111111111';
const BOOK_B = '22222222-2222-4222-8222-222222222222';

async function withLegacySchema(check) {
    const client = new Client({ connectionString });
    await client.connect();
    const schema = 'book_migration_test_' + randomUUID().replaceAll('-', '');
    try {
        await client.query('CREATE SCHEMA "' + schema + '"');
        await client.query('SET search_path TO "' + schema + '"');
        await client.query('CREATE TABLE signal_sets (id text PRIMARY KEY)');
        await client.query('CREATE TABLE signals (id text PRIMARY KEY)');
        await client.query(legacyMigration);

        await client.query("INSERT INTO signal_sets (id) VALUES ('set-a'), ('set-b'), ('set-c')");
        await client.query("INSERT INTO signals (id) VALUES ('CDQ-001'), ('CDQ-002')");
        const insertBook =
            'INSERT INTO books (id, slug, title, description, authors, url, signal_set_id) ' +
            'VALUES ($1, $2, $3, $4, $5, $6, $7)';
        await client.query(insertBook, [
            BOOK_A,
            'book-a',
            'Book A',
            'Legacy book A',
            ['Author A'],
            'https://example.org/books/a?chapter=1',
            'set-a',
        ]);
        await client.query(insertBook, [
            BOOK_B,
            'book-b',
            'Book B',
            'Legacy book B',
            ['Author B'],
            'http://example.org/books/b',
            'set-b',
        ]);
        await client.query(
            "INSERT INTO signal_books (book_id, signal_id, relationship) VALUES ($1, 'CDQ-001', 'derived_from'), ($2, 'CDQ-002', 'supports')",
            [BOOK_A, BOOK_B],
        );

        await check(client);
    } finally {
        try {
            // A failed migration leaves PostgreSQL inside an aborted BEGIN block.
            await client.query('ROLLBACK');
            await client.query('SET search_path TO public');
            await client.query('DROP SCHEMA IF EXISTS "' + schema + '" CASCADE');
        } finally {
            await client.end();
        }
    }
}

async function tableColumns(client) {
    const result = await client.query(
        "SELECT column_name FROM information_schema.columns WHERE table_schema = current_schema() AND table_name = 'books' ORDER BY column_name",
    );
    return result.rows.map((row) => row.column_name);
}

async function dataSnapshot(client) {
    const books = await client.query('SELECT id::text AS id, title, url, signal_set_id FROM books ORDER BY id');
    const references = await client.query(
        'SELECT book_id::text AS book_id, signal_id, relationship FROM signal_books ORDER BY book_id',
    );
    return { books: books.rows, references: references.rows };
}

test('migration drops only obsolete book fields and preserves IDs, set links and signal_books', async () => {
    await withLegacySchema(async (client) => {
        const before = await dataSnapshot(client);
        assert.equal((await tableColumns(client)).length, 14);

        await client.query(bookUpgrade);

        assert.deepEqual(await tableColumns(client), ['id', 'signal_set_id', 'title', 'url']);
        assert.deepEqual(await dataSnapshot(client), before);

        const invalidUrls = [
            'javascript:alert(1)',
            'ftp://example.org/book',
            'https://?x',
            'https://#fragment',
            'https:///missing-host',
            'https://example.org/space here',
            '',
        ];
        for (const url of invalidUrls) {
            await assert.rejects(
                client.query('INSERT INTO books (title, url, signal_set_id) VALUES ($1, $2, $3)', [
                    'Invalid book',
                    url,
                    'set-c',
                ]),
                { code: '23514' },
                'Expected a CHECK violation for ' + JSON.stringify(url),
            );
        }
        await assert.rejects(
            client.query('INSERT INTO books (title, url, signal_set_id) VALUES ($1, $2, $3)', [
                'Null URL',
                null,
                'set-c',
            ]),
            { code: '23502' },
        );
        await assert.rejects(
            client.query('INSERT INTO books (title, url, signal_set_id) VALUES ($1, $2, $3)', [
                'Unknown set',
                'https://example.org/book',
                'set-missing',
            ]),
            { code: '23503' },
        );
    });
});

for (const invalidUrl of [null, 'https://?x', 'ftp://example.org/b']) {
    test('invalid legacy URL aborts the upgrade with all data and columns intact: ' + String(invalidUrl), async () => {
        await withLegacySchema(async (client) => {
            await client.query('UPDATE books SET url = $1 WHERE id = $2', [invalidUrl, BOOK_B]);
            const before = await dataSnapshot(client);
            const columnsBefore = await tableColumns(client);

            await assert.rejects(client.query(bookUpgrade), /books contains missing or invalid HTTP\(S\) URLs/);
            await client.query('ROLLBACK');

            assert.deepEqual(await tableColumns(client), columnsBefore);
            assert.deepEqual(await dataSnapshot(client), before);
            const checks = await client.query(
                "SELECT conname FROM pg_constraint WHERE conrelid = 'books'::regclass ORDER BY conname",
            );
            assert.ok(checks.rows.some((row) => row.conname === 'books_authors_nonempty'));
            assert.ok(checks.rows.some((row) => row.conname === 'books_slug_format'));
        });
    });
}

test('a late dependency error rolls back already-executed migration statements', async () => {
    await withLegacySchema(async (client) => {
        await client.query('CREATE VIEW legacy_book_authors AS SELECT id, authors FROM books');
        const before = await dataSnapshot(client);
        const columnsBefore = await tableColumns(client);

        await assert.rejects(client.query(bookUpgrade), { code: '2BP01' });
        await client.query('ROLLBACK');

        assert.deepEqual(await tableColumns(client), columnsBefore);
        assert.deepEqual(await dataSnapshot(client), before);
        const checks = await client.query("SELECT conname FROM pg_constraint WHERE conrelid = 'books'::regclass");
        assert.ok(checks.rows.some((row) => row.conname === 'books_slug_format'));
        assert.ok(checks.rows.some((row) => row.conname === 'books_authors_nonempty'));
    });
});
