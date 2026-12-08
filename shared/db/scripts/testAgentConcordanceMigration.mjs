import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import pg from 'pg';

const connectionString = process.env.CONCORDANCE_MIGRATION_TEST_DATABASE_URL;
const parsed = connectionString ? new URL(connectionString) : null;
if (
    process.env.CI !== 'true' ||
    !parsed ||
    !['localhost', '127.0.0.1'].includes(parsed.hostname) ||
    parsed.pathname !== '/iron_bro_test'
) {
    throw new Error('Concordance migration tests require disposable CI iron_bro_test PostgreSQL');
}
const sql = await readFile(new URL('./migrateAgentPropositionConcordance.sql', import.meta.url), 'utf8');

test('additive Concordance upgrade preserves historical rows and prevents invalid propositions', async () => {
    const client = new pg.Client({ connectionString });
    await client.connect();
    const schema = 'concordance_upgrade_' + randomUUID().replaceAll('-', '');
    const oldSignal = randomUUID();
    const oldSet = randomUUID();
    try {
        await client.query('CREATE SCHEMA "' + schema + '"');
        await client.query('SET search_path TO "' + schema + '"');
        await client.query(
            'CREATE TABLE review_checks (id uuid PRIMARY KEY, check_status text NOT NULL, finding text)',
        );
        await client.query('CREATE TABLE signals (id uuid PRIMARY KEY)');
        await client.query('CREATE TABLE signal_sets (id uuid PRIMARY KEY)');
        await client.query(`CREATE TABLE threshold_rules (
            id uuid PRIMARY KEY, kind text NOT NULL, parameter text, value text,
            unit text, metric text, threshold double precision NOT NULL
        )`);
        await client.query(
            "ALTER TABLE threshold_rules ADD CONSTRAINT threshold_rules_dimensions_valid CHECK (kind = 'score' AND metric IN ('weight', 'rating', 'performanceScore'))",
        );
        await client.query(
            'ALTER TABLE threshold_rules ADD CONSTRAINT threshold_rules_numeric_valid CHECK (threshold >= -1000)',
        );
        await client.query(
            'CREATE TABLE signal_statistics (signal_id uuid NOT NULL, parameter text NOT NULL, value text NOT NULL, count bigint NOT NULL)',
        );
        await client.query(
            "ALTER TABLE signal_statistics ADD CONSTRAINT signal_statistics_parameter_valid CHECK (parameter IN ('delivery', 'checkStatus', 'finding', 'userVerdict', 'fixStatus', 'userNote', 'signalFeedback'))",
        );
        await client.query(
            "ALTER TABLE signal_statistics ADD CONSTRAINT signal_statistics_value_valid CHECK (parameter = 'delivery' AND value = 'served')",
        );
        await client.query('INSERT INTO signals (id) VALUES ($1)', [oldSignal]);
        await client.query('INSERT INTO signal_sets (id) VALUES ($1)', [oldSet]);
        const oldRule = randomUUID();
        await client.query(
            "INSERT INTO threshold_rules (id, kind, metric, threshold) VALUES ($1, 'score', 'rating', 2)",
            [oldRule],
        );
        await client.query(
            "INSERT INTO review_checks (id, check_status, finding) VALUES ($1, 'checked', 'suspected')",
            [randomUUID()],
        );
        await client.query(
            "INSERT INTO signal_statistics (signal_id, parameter, value, count) VALUES ($1, 'delivery', 'served', 12)",
            [oldSignal],
        );
        await client.query(sql);
        await client.query(sql); // idempotent on an already migrated DB

        assert.equal(
            (await client.query('SELECT count(*) FROM review_checks WHERE agent_proposition IS NULL')).rows[0].count,
            '1',
        );
        assert.deepEqual((await client.query('SELECT id, concordance FROM signals')).rows, [
            { id: oldSignal, concordance: null },
        ]);
        assert.deepEqual((await client.query('SELECT id, concordance FROM signal_sets')).rows, [
            { id: oldSet, concordance: null },
        ]);
        assert.equal(
            (await client.query("SELECT count FROM signal_statistics WHERE parameter = 'delivery'")).rows[0].count,
            '12',
        );
        assert.equal(
            (await client.query('SELECT metric, threshold FROM threshold_rules WHERE id=$1', [oldRule])).rows[0].metric,
            'rating',
        );
        await client.query(
            "INSERT INTO threshold_rules (id, kind, metric, threshold) VALUES ($1, 'score', 'concordance', 75)",
            [randomUUID()],
        );
        await client.query(
            "INSERT INTO threshold_rules (id, kind, parameter, value, unit, threshold) VALUES ($1, 'statistic', 'verdictAgreement', 'agree', 'count', 20)",
            [randomUUID()],
        );
        for (const invalid of [-1, 101]) {
            await assert.rejects(
                client.query(
                    "INSERT INTO threshold_rules (id, kind, metric, threshold) VALUES ($1, 'score', 'concordance', $2)",
                    [randomUUID(), invalid],
                ),
                { code: '23514' },
            );
        }
        await client.query(
            "UPDATE review_checks SET agent_proposition = 'confirmed' WHERE check_status = 'checked' AND finding = 'suspected'",
        );
        await assert.rejects(client.query("UPDATE review_checks SET agent_proposition = 'withheld'"), {
            code: '23514',
        });
        await client.query("INSERT INTO signal_statistics VALUES ($1, 'verdictAgreement', 'agree', 1)", [oldSignal]);
        await client.query("INSERT INTO signal_statistics VALUES ($1, 'agentProposition', 'confirmed', 1)", [
            oldSignal,
        ]);
        await assert.rejects(
            client.query("INSERT INTO signal_statistics VALUES ($1, 'verdictAgreement', 'private-text', 1)", [
                oldSignal,
            ]),
            { code: '23514' },
        );
        await assert.rejects(client.query('UPDATE signals SET concordance = 101'), { code: '23514' });
        await assert.rejects(client.query('UPDATE signal_sets SET concordance = -1'), { code: '23514' });
        assert.equal((await client.query('SELECT count(*) FROM signal_statistics')).rows[0].count, '3');
    } finally {
        try {
            await client.query('ROLLBACK');
            await client.query('SET search_path TO public');
            await client.query('DROP SCHEMA IF EXISTS "' + schema + '" CASCADE');
        } finally {
            await client.end();
        }
    }
});
