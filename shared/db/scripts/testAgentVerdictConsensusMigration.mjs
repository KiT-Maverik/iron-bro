import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import pg from 'pg';

const connectionString = process.env.CONSENSUS_MIGRATION_TEST_DATABASE_URL;
if (!connectionString) throw new Error('CONSENSUS_MIGRATION_TEST_DATABASE_URL must point to a disposable database');
const migration = await readFile(new URL('./migrateAgentVerdictConsensus.sql', import.meta.url), 'utf8');
const { Client } = pg;

test('populated verdict upgrade preserves old owner decisions and enforces the new taxonomy', async () => {
    const db = new Client({ connectionString });
    const schema = 'consensus_upgrade_' + randomUUID().replaceAll('-', '');
    await db.connect();
    try {
        await db.query('CREATE SCHEMA "' + schema + '"');
        await db.query('SET search_path TO "' + schema + '"');
        await db.query('CREATE TABLE signals (id uuid PRIMARY KEY, weight integer NOT NULL DEFAULT 0)');
        await db.query('CREATE TABLE signal_sets (id uuid PRIMARY KEY, rating double precision NOT NULL DEFAULT 0)');
        await db.query(`
            CREATE TABLE review_checks (
                id uuid PRIMARY KEY, check_status text NOT NULL, finding text,
                user_verdict text, agent_suggested_verdict text, fix_status text,
                user_note text, signal_feedback text, signal_feedback_note text
            )
        `);
        await db.query(`
            CREATE TABLE threshold_rules (
                id uuid PRIMARY KEY,
                kind text NOT NULL, metric text, parameter text, value text, unit text,
                CONSTRAINT threshold_rules_dimensions_valid CHECK (
                    kind = 'score' AND metric IN ('weight', 'rating', 'performanceScore')
                    AND parameter IS NULL AND value IS NULL AND unit IS NULL
                )
            )
        `);
        const oldRule = randomUUID();
        const checkId = randomUUID();
        const maskedId = randomUUID();
        const signalId = randomUUID();
        const setId = randomUUID();
        await db.query("INSERT INTO threshold_rules(id,kind,metric) VALUES($1,'score','rating')", [oldRule]);
        await db.query('INSERT INTO signals(id,weight) VALUES($1,7)', [signalId]);
        await db.query('INSERT INTO signal_sets(id,rating) VALUES($1,0.75)', [setId]);
        await db.query(
            `INSERT INTO review_checks (id,check_status,finding,user_verdict,agent_suggested_verdict,fix_status,signal_feedback)
             VALUES ($1,'checked','suspected','confirmed','undetermined','deferred','ok'),
                    ($2,'checked','suspected','withheld','confirmed','withheld','ok')`,
            [checkId, maskedId],
        );

        // A repeated upgrade must be safe for partially upgraded feature databases.
        await db.query(migration);
        await db.query(migration);
        const legacy = await db.query(
            'SELECT user_verdict,agent_suggested_verdict,fix_status FROM review_checks WHERE id=$1',
            [checkId],
        );
        assert.deepEqual(legacy.rows[0], {
            user_verdict: 'confirmed',
            agent_suggested_verdict: null,
            fix_status: 'deferred',
        });
        assert.equal(
            (await db.query('SELECT agent_suggested_verdict FROM review_checks WHERE id=$1', [maskedId])).rows[0]
                .agent_suggested_verdict,
            null,
        );
        assert.equal(
            (await db.query('SELECT metric FROM threshold_rules WHERE id=$1', [oldRule])).rows[0].metric,
            'rating',
        );
        await db.query("INSERT INTO threshold_rules(id,kind,metric) VALUES($1,'score','consensusScore')", [
            randomUUID(),
        ]);
        await db.query(
            "INSERT INTO threshold_rules(id,kind,parameter,value,unit) VALUES($1,'statistic','userVerdict','not-worth-fixing','count')",
            [randomUUID()],
        );
        assert.equal((await db.query('SELECT weight FROM signals WHERE id=$1', [signalId])).rows[0].weight, 7);
        assert.equal((await db.query('SELECT rating FROM signal_sets WHERE id=$1', [setId])).rows[0].rating, 0.75);

        const proposalId = randomUUID();
        await db.query(
            `INSERT INTO review_checks(id,check_status,finding,user_verdict,agent_suggested_verdict,fix_status,signal_feedback)
             VALUES($1,'checked','suspected','too-expensive-to-fix','fix-now','wont-fix','ok')`,
            [proposalId],
        );
        await db.query(
            "UPDATE review_checks SET user_verdict='false-positive',agent_suggested_verdict='put-in-backlog',fix_status='skipped' WHERE id=$1",
            [proposalId],
        );
        await db.query(
            "UPDATE review_checks SET user_verdict='not-worth-fixing',agent_suggested_verdict='too-expensive-to-fix' WHERE id=$1",
            [proposalId],
        );
        for (const invalid of [
            'confirmed',
            'false-positive',
            'irrelevant',
            'trivial',
            'spam',
            'withheld',
            'skipped',
            'not-applicable',
            'deferred-to-human',
            'undetermined',
        ]) {
            await assert.rejects(
                db.query('UPDATE review_checks SET agent_suggested_verdict=$1 WHERE id=$2', [invalid, proposalId]),
                { code: '23514' },
                invalid,
            );
        }
        await assert.rejects(
            db.query(
                "UPDATE review_checks SET user_verdict='withheld',agent_suggested_verdict='fix-now',fix_status='withheld' WHERE id=$1",
                [proposalId],
            ),
            { code: '23514' },
        );
        await db.query(
            "UPDATE review_checks SET user_verdict='withheld',agent_suggested_verdict=NULL,fix_status='withheld' WHERE id=$1",
            [proposalId],
        );
        await assert.rejects(
            db.query("UPDATE review_checks SET agent_suggested_verdict='fix-now' WHERE id=$1", [proposalId]),
            { code: '23514' },
        );
        await db.query(
            "UPDATE review_checks SET check_status='skipped',finding='skipped',user_verdict='skipped',agent_suggested_verdict=NULL,fix_status='skipped' WHERE id=$1",
            [proposalId],
        );
        await assert.rejects(
            db.query("UPDATE review_checks SET agent_suggested_verdict='fix-now' WHERE id=$1", [proposalId]),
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
