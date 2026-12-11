import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import pg from 'pg';

const connectionString = process.env.SOURCES_MIGRATION_TEST_DATABASE_URL;
if (!connectionString) throw new Error('Use a disposable PostgreSQL URL in SOURCES_MIGRATION_TEST_DATABASE_URL');
const upgrade = await readFile(new URL('./migrateSources.sql', import.meta.url), 'utf8');
const setTypeUpgrade = await readFile(new URL('./migrateSignalSetType.sql', import.meta.url), 'utf8');
const { Client } = pg;
const ids = {
    published: '11111111-1111-4111-8111-111111111111',
    article: '22222222-2222-4222-8222-222222222222',
    book: '33333333-3333-4333-8333-333333333333',
    duplicateBook: '44444444-4444-4444-8444-444444444444',
    signal: '66666666-6666-4666-8666-666666666666',
    proposal: '77777777-7777-4777-8777-777777777777',
    setA: '88888888-8888-4888-8888-888888888888',
    setB: '99999999-9999-4999-8999-999999999999',
};

async function withLegacySchema(run) {
    const db = new Client({ connectionString });
    const schema = 'sources_upgrade_' + randomUUID().replaceAll('-', '');
    await db.connect();
    try {
        await db.query('CREATE SCHEMA "' + schema + '"');
        await db.query('SET search_path TO "' + schema + '"');
        await db.query("CREATE TYPE publication_type AS ENUM ('book', 'article')");
        await db.query('CREATE TABLE signals (id uuid PRIMARY KEY)');
        await db.query('CREATE TABLE signal_proposals (id uuid PRIMARY KEY)');
        await db.query('CREATE TABLE signal_sets (id uuid PRIMARY KEY)');
        await db.query(
            'CREATE TABLE publications (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), slug text NOT NULL UNIQUE, type publication_type NOT NULL, title text NOT NULL, url text, year integer, publisher text, authors text[], created_at timestamptz NOT NULL DEFAULT now())',
        );
        await db.query('CREATE UNIQUE INDEX publications_type_url_uq ON publications(type,url)');
        await db.query(
            "ALTER TABLE publications ADD CONSTRAINT publications_title_valid CHECK (length(btrim(title)) BETWEEN 1 AND 300 AND title !~ '[[:cntrl:]]')",
        );
        await db.query(
            "ALTER TABLE publications ADD CONSTRAINT publications_url_valid CHECK (url IS NULL OR (length(url) <= 2048 AND url ~* '^https?://[^/@[:space:]]+([/?#]|$)' AND url !~ '[[:cntrl:]]'))",
        );
        await db.query(
            'CREATE TABLE books (id uuid PRIMARY KEY, title text NOT NULL, url text NOT NULL, signal_set_id uuid NOT NULL UNIQUE REFERENCES signal_sets(id) ON DELETE RESTRICT)',
        );
        await db.query(
            'CREATE TABLE signal_publications (signal_id uuid NOT NULL REFERENCES signals(id), publication_id uuid NOT NULL REFERENCES publications(id), CONSTRAINT signal_publications_pk PRIMARY KEY(signal_id,publication_id))',
        );
        await db.query('CREATE INDEX signal_publications_publication_idx ON signal_publications(publication_id)');
        await db.query(
            'CREATE TABLE signal_proposal_publications (proposal_id uuid NOT NULL REFERENCES signal_proposals(id), publication_id uuid NOT NULL REFERENCES publications(id), CONSTRAINT signal_proposal_publications_pk PRIMARY KEY(proposal_id,publication_id))',
        );
        await db.query(
            'CREATE INDEX signal_proposal_publications_publication_idx ON signal_proposal_publications(publication_id)',
        );
        await db.query('INSERT INTO signals VALUES($1)', [ids.signal]);
        await db.query('INSERT INTO signal_proposals VALUES($1)', [ids.proposal]);
        await db.query('INSERT INTO signal_sets VALUES($1),($2)', [ids.setA, ids.setB]);
        await db.query(
            "INSERT INTO publications(id,slug,type,title,url) VALUES ($1,'cited-book','book','Book','https://example.org/book'),($2,'article','article','Article','https://example.org/article')",
            [ids.published, ids.article],
        );
        await db.query(
            "INSERT INTO books(id,title,url,signal_set_id) VALUES($1,'Book','https://example.org/book',$3),($2,'Other Book','https://example.org/other',$4)",
            [ids.duplicateBook, ids.book, ids.setA, ids.setB],
        );
        await db.query('INSERT INTO signal_publications VALUES($1,$2)', [ids.signal, ids.published]);
        await db.query('INSERT INTO signal_proposal_publications VALUES($1,$2)', [ids.proposal, ids.article]);
        await run(db);
    } finally {
        try {
            await db.query('ROLLBACK');
            await db.query('SET search_path TO public');
            await db.query('DROP SCHEMA IF EXISTS "' + schema + '" CASCADE');
        } finally {
            await db.end();
        }
    }
}

test('real populated migration preserves cited UUIDs and coalesces book links', async () => {
    await withLegacySchema(async (db) => {
        await db.query(upgrade);
        const cols = await db.query(
            "SELECT column_name FROM information_schema.columns WHERE table_schema=current_schema() AND table_name='sources' ORDER BY column_name",
        );
        assert.deepEqual(
            cols.rows.map((x) => x.column_name),
            ['affiliations', 'id', 'last_reviewed_commit_sha', 'title', 'type', 'url'],
        );
        const results = await db.query('SELECT id FROM sources ORDER BY id');
        assert.deepEqual(
            results.rows.map((x) => x.id),
            [ids.published, ids.article, ids.book],
        );
        const sets = await db.query('SELECT id, source_id FROM signal_sets ORDER BY id');
        assert.deepEqual(sets.rows, [
            { id: ids.setA, source_id: ids.published },
            { id: ids.setB, source_id: ids.book },
        ]);
        assert.deepEqual((await db.query('SELECT signal_id, source_id FROM signal_sources')).rows, [
            { signal_id: ids.signal, source_id: ids.published },
        ]);
        assert.deepEqual((await db.query('SELECT proposal_id, source_id FROM signal_proposal_sources')).rows, [
            { proposal_id: ids.proposal, source_id: ids.article },
        ]);
        const old = await db.query(
            "SELECT count(*)::integer AS n FROM information_schema.tables WHERE table_schema=current_schema() AND table_name IN ('books','publications','signal_publications','signal_proposal_publications')",
        );
        assert.equal(old.rows[0].n, 0);
        const constraints = (
            await db.query("SELECT conname FROM pg_constraint WHERE conrelid='sources'::regclass AND contype='c'")
        ).rows.map((row) => row.conname);
        assert.ok(constraints.includes('sources_title_valid'));
        assert.ok(constraints.includes('sources_url_valid'));
        assert.ok(!constraints.includes('publications_title_valid'));
        assert.ok(!constraints.includes('publications_url_valid'));
        await assert.rejects(
            db.query('INSERT INTO sources(type,title,url) VALUES($1,$2,$3)', [
                'article',
                'Invalid\\nTitle'.replace('\\n', '\n'),
                'https://example.org/invalid-title',
            ]),
            { code: '23514' },
        );
        await assert.rejects(
            db.query('INSERT INTO sources(type,title,url) VALUES($1,$2,$3)', [
                'article',
                'Invalid URL',
                'https://example.org/path\\nunsafe'.replace('\\n', '\n'),
            ]),
            { code: '23514' },
        );
        await assert.rejects(
            db.query("INSERT INTO sources(type,title,url) VALUES('repository','Bad','javascript:alert(1)')"),
            { code: '23514' },
        );
    });
});

test('non-canonical legacy root URLs abort before destructive migration steps', async () => {
    await withLegacySchema(async (db) => {
        await db.query("UPDATE publications SET url='https://example.org' WHERE id=$1", [ids.article]);
        await assert.rejects(db.query(upgrade), /Non-canonical source URLs/);
        await db.query('ROLLBACK');
        assert.equal((await db.query('SELECT count(*) FROM publications')).rows[0].count, '2');
        assert.equal((await db.query('SELECT count(*) FROM signal_publications')).rows[0].count, '1');
    });
});

test('ambiguous old books fail closed without changing any catalog or citation rows', async () => {
    await withLegacySchema(async (db) => {
        const setId = randomUUID();
        await db.query('INSERT INTO signal_sets(id) VALUES($1)', [setId]);
        await db.query(
            "INSERT INTO books(id,title,url,signal_set_id) VALUES($1,'Different edition','https://example.org/book',$2)",
            [randomUUID(), setId],
        );
        await assert.rejects(db.query(upgrade), /Ambiguous books sharing a URL/);
        await db.query('ROLLBACK');
        assert.equal((await db.query('SELECT count(*) FROM books')).rows[0].count, '3');
        assert.equal((await db.query('SELECT count(*) FROM publications')).rows[0].count, '2');
        assert.equal((await db.query('SELECT count(*) FROM signal_publications')).rows[0].count, '1');
    });
});

test('conflicting publication and book titles for the same URL are rejected transactionally', async () => {
    await withLegacySchema(async (db) => {
        await db.query("UPDATE publications SET title = 'Another edition' WHERE id = $1", [ids.published]);
        await assert.rejects(db.query(upgrade), /Ambiguous books sharing a URL/);
        await db.query('ROLLBACK');
        assert.equal(
            (await db.query('SELECT title FROM publications WHERE id = $1', [ids.published])).rows[0].title,
            'Another edition',
        );
        assert.equal((await db.query('SELECT count(*) FROM books')).rows[0].count, '2');
    });
});

test('late destructive DDL failure rolls back renamed tables and UUIDs', async () => {
    await withLegacySchema(async (db) => {
        await db.query('CREATE VIEW depends_on_books AS SELECT id,title FROM books');
        await assert.rejects(db.query(upgrade), { code: '2BP01' });
        await db.query('ROLLBACK');
        assert.equal((await db.query('SELECT count(*) FROM publications')).rows[0].count, '2');
        assert.equal((await db.query('SELECT count(*) FROM books')).rows[0].count, '2');
        assert.equal((await db.query('SELECT count(*) FROM signal_publications')).rows[0].count, '1');
    });
});

test('signal-set book classification survives both catalog migration orders', async () => {
    for (const order of ['type-before-sources', 'type-after-sources']) {
        await withLegacySchema(async (db) => {
            if (order === 'type-before-sources') {
                await db.query(setTypeUpgrade);
                await db.query(upgrade);
            } else {
                await db.query(upgrade);
                await db.query(setTypeUpgrade);
            }
            const sets = await db.query('SELECT id, type, source_id FROM signal_sets ORDER BY id');
            assert.deepEqual(
                sets.rows.map((row) => ({ id: row.id, type: row.type })),
                [
                    { id: ids.setA, type: 'book' },
                    { id: ids.setB, type: 'book' },
                ],
                order + ': book classification and source references must survive',
            );
            assert.ok(
                sets.rows.every((row) => row.source_id),
                order + ': book source linkage must survive',
            );
            const constraint = await db.query(
                "SELECT convalidated FROM pg_constraint WHERE conrelid='signal_sets'::regclass AND conname='signal_sets_type_valid'",
            );
            assert.equal(constraint.rows[0]?.convalidated, true);
        });
    }
});
