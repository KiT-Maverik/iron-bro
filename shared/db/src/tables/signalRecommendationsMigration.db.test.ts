import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import pg from 'pg';

const migrationSql = readFileSync(new URL('../../scripts/migrateSignalRecommendations.sql', import.meta.url), 'utf8');
const connectionString = process.env.IRON_BRO_TEST_DATABASE_URL;

test('signal recommendations rename uses two transactional SQL column renames', () => {
    assert.match(migrationSql, /BEGIN;/);
    assert.match(migrationSql, /ALTER TABLE signals RENAME COLUMN remediation TO recommendations;/);
    assert.match(migrationSql, /ALTER TABLE signal_proposals RENAME COLUMN remediation TO recommendations;/);
    assert.match(migrationSql, /COMMIT;/);
    assert.doesNotMatch(migrationSql, /DROP COLUMN|ADD COLUMN|UPDATE signals|TRUNCATE|DELETE FROM/i);
});

test(
    'populated signal and proposal rows survive recommendations rename and remain mutable',
    { skip: !connectionString },
    async () => {
        const client = new pg.Client({ connectionString });
        const schema = 'signal_recommendation_test_' + randomUUID().replaceAll('-', '');
        await client.connect();
        try {
            await client.query('CREATE SCHEMA "' + schema + '"');
            await client.query('SET search_path TO "' + schema + '", public');
            await client.query('CREATE TABLE signals (id text PRIMARY KEY, remediation text NOT NULL)');
            await client.query('CREATE TABLE signal_proposals (id text PRIMARY KEY, remediation text NOT NULL)');
            await client.query("INSERT INTO signals VALUES ('s', 'Exact original signal text')");
            await client.query("INSERT INTO signal_proposals VALUES ('p', 'Exact original proposal text')");
            await client.query(migrationSql);
            for (const [table, id, original] of [
                ['signals', 's', 'Exact original signal text'],
                ['signal_proposals', 'p', 'Exact original proposal text'],
            ] as const) {
                const columns = await client.query<{ column_name: string; is_nullable: string }>(
                    'SELECT column_name, is_nullable FROM information_schema.columns WHERE table_schema = $1 AND table_name = $2',
                    [schema, table],
                );
                assert.equal(
                    columns.rows.some((row) => row.column_name === 'remediation'),
                    false,
                );
                assert.deepEqual(
                    columns.rows.find((row) => row.column_name === 'recommendations'),
                    {
                        column_name: 'recommendations',
                        is_nullable: 'NO',
                    },
                );
                const stored = await client.query<{ recommendations: string }>(
                    'SELECT recommendations FROM ' + table + ' WHERE id=$1',
                    [id],
                );
                assert.deepEqual(
                    stored.rows.map((row) => row.recommendations),
                    [original],
                );
                await client.query('UPDATE ' + table + ' SET recommendations=$1 WHERE id=$2', [
                    original + ' updated',
                    id,
                ]);
                const updated = await client.query<{ recommendations: string }>(
                    'SELECT recommendations FROM ' + table + ' WHERE id=$1',
                    [id],
                );
                assert.equal(updated.rows[0]?.recommendations, original + ' updated');
            }
        } finally {
            await client.query('ROLLBACK').catch(() => undefined);
            await client.query('SET search_path TO public').catch(() => undefined);
            await client.query('DROP SCHEMA IF EXISTS "' + schema + '" CASCADE').catch(() => undefined);
            await client.end();
        }
    },
);
