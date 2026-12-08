import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import pg from 'pg';

const connectionString = process.env.CONSENSUS_MIGRATION_TEST_DATABASE_URL;
if (!connectionString) throw new Error('CONSENSUS_MIGRATION_TEST_DATABASE_URL must point to a disposable database');
const migration = await readFile(new URL('./migrateAgentVerdictConsensus.sql', import.meta.url), 'utf8');
const { Client } = pg;

test('populated additive Consensus migration preserves reviews and rejects invalid values', async () => {
    const db = new Client({ connectionString });
    const schema = 'consensus_upgrade_' + randomUUID().replaceAll('-', '');
    await db.connect();
    try {
        await db.query('CREATE SCHEMA "' + schema + '"');
        await db.query('SET search_path TO "' + schema + '"');
        await db.query('CREATE TABLE signals (id uuid PRIMARY KEY, weight integer NOT NULL DEFAULT 0)');
        await db.query('CREATE TABLE signal_sets (id uuid PRIMARY KEY, rating double precision NOT NULL DEFAULT 0)');
        await db.query(
            'CREATE TABLE review_checks (id uuid PRIMARY KEY, check_status text NOT NULL, finding text, user_verdict text)',
        );
        await db.query(`
            CREATE TABLE threshold_rules (
                id uuid PRIMARY KEY,
                kind text NOT NULL,
                metric text,
                parameter text,
                value text,
                unit text,
                CONSTRAINT threshold_rules_dimensions_valid CHECK (
                    kind = 'score' AND metric IN ('weight', 'rating', 'performanceScore')
                    AND parameter IS NULL AND value IS NULL AND unit IS NULL
                )
            )
        `);
        const oldThresholdId = randomUUID();
        await db.query("INSERT INTO threshold_rules(id,kind,metric) VALUES($1,'score','rating')", [oldThresholdId]);
        const checkId = randomUUID();
        const signalId = randomUUID();
        const setId = randomUUID();
        await db.query('INSERT INTO signals(id,weight) VALUES($1,7)', [signalId]);
        await db.query('INSERT INTO signal_sets(id,rating) VALUES($1,0.75)', [setId]);
        await db.query(
            "INSERT INTO review_checks(id,check_status,finding,user_verdict) VALUES($1,'checked','suspected','confirmed')",
            [checkId],
        );
        // A temporary feature-branch database may already contain the old
        // uncertainty sentinel, which must not become a fabricated human handoff.
        await db.query('ALTER TABLE review_checks ADD COLUMN agent_suggested_verdict text');
        await db.query("UPDATE review_checks SET agent_suggested_verdict='undetermined' WHERE id=$1", [checkId]);

        await db.query(migration);
        await db.query(migration); // Safe repeat after a partially interrupted operator workflow.
        const report = await db.query('SELECT * FROM review_checks WHERE id=$1', [checkId]);
        assert.equal(report.rows.length, 1);
        assert.equal(report.rows[0].user_verdict, 'confirmed');
        assert.equal(report.rows[0].agent_suggested_verdict, null);
        // The existing CHECK formerly rejected consensusScore. Its upgrade must
        // preserve saved rules and accept the new metric without recreating tables.
        assert.equal(
            (await db.query('SELECT metric FROM threshold_rules WHERE id=$1', [oldThresholdId])).rows[0].metric,
            'rating',
        );
        await db.query("INSERT INTO threshold_rules(id,kind,metric) VALUES($1,'score','consensusScore')", [
            randomUUID(),
        ]);
        assert.equal(
            (await db.query("SELECT count(*)::integer AS n FROM threshold_rules WHERE metric='consensusScore'")).rows[0]
                .n,
            1,
        );
        assert.equal((await db.query('SELECT weight FROM signals WHERE id=$1', [signalId])).rows[0].weight, 7);
        assert.equal((await db.query('SELECT rating FROM signal_sets WHERE id=$1', [setId])).rows[0].rating, 0.75);

        // The PostgreSQL boundary must reject any direct write that reveals
        // an unmasked agent verdict when the owner withheld their opinion.
        await assert.rejects(
            db.query(
                "UPDATE review_checks SET user_verdict='withheld', agent_suggested_verdict='confirmed' WHERE id=$1",
                [checkId],
            ),
            { code: '23514' },
        );
        await db.query(
            "UPDATE review_checks SET user_verdict='withheld', agent_suggested_verdict='withheld' WHERE id=$1",
            [checkId],
        );
        assert.equal(
            (await db.query('SELECT agent_suggested_verdict FROM review_checks WHERE id=$1', [checkId])).rows[0]
                .agent_suggested_verdict,
            'withheld',
        );
        await db.query("UPDATE review_checks SET check_status='withheld', finding='withheld' WHERE id=$1", [checkId]);
        await assert.rejects(
            db.query("UPDATE review_checks SET agent_suggested_verdict='false-positive' WHERE id=$1", [checkId]),
            { code: '23514' },
        );
        await db.query(
            "UPDATE review_checks SET check_status='checked', finding='suspected', user_verdict='confirmed' WHERE id=$1",
            [checkId],
        );
        await db.query("UPDATE review_checks SET agent_suggested_verdict='false-positive' WHERE id=$1", [checkId]);
        await db.query("UPDATE review_checks SET agent_suggested_verdict='deferred-to-human' WHERE id=$1", [checkId]);
        await assert.rejects(
            db.query("UPDATE review_checks SET agent_suggested_verdict='undetermined' WHERE id=$1", [checkId]),
            { code: '23514' },
        );
        await assert.rejects(
            db.query("UPDATE review_checks SET agent_suggested_verdict='deferred-to-human' WHERE id=$1", [checkId]),
            { code: '23514' },
        );
        assert.equal(
            (await db.query('SELECT agent_suggested_verdict FROM review_checks WHERE id=$1', [checkId])).rows[0]
                .agent_suggested_verdict,
            'deferred-to-human',
        );
        await assert.rejects(
            db.query("UPDATE review_checks SET agent_suggested_verdict='skipped' WHERE id=$1", [checkId]),
            { code: '23514' },
        );
        await assert.rejects(db.query("UPDATE review_checks SET finding='not-found' WHERE id=$1", [checkId]), {
            code: '23514',
        });
        await db.query(
            "UPDATE review_checks SET check_status='skipped', finding='skipped', user_verdict='skipped', agent_suggested_verdict='skipped' WHERE id=$1",
            [checkId],
        );
        await db.query(
            "UPDATE review_checks SET check_status='checked', finding='not-found', user_verdict='skipped', agent_suggested_verdict='not-applicable' WHERE id=$1",
            [checkId],
        );
        await assert.rejects(
            db.query("UPDATE review_checks SET agent_suggested_verdict='confirmed' WHERE id=$1", [checkId]),
            { code: '23514' },
        );
        await assert.rejects(db.query('UPDATE signals SET consensus_score=101 WHERE id=$1', [signalId]), {
            code: '23514',
        });
        await db.query('UPDATE signals SET consensus_score=50 WHERE id=$1', [signalId]);
        await db.query('UPDATE signal_sets SET consensus_score=50 WHERE id=$1', [setId]);
        assert.equal(
            (await db.query('SELECT consensus_score FROM signal_sets WHERE id=$1', [setId])).rows[0].consensus_score,
            50,
        );
    } finally {
        await db.query('ROLLBACK').catch(() => undefined);
        await db.query('SET search_path TO public').catch(() => undefined);
        await db.query('DROP SCHEMA IF EXISTS "' + schema + '" CASCADE').catch(() => undefined);
        await db.end();
    }
});
