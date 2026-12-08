import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';
import pg from 'pg';

// This test must never run against the owner's local/production database.
const connectionString = process.env.DATABASE_URL;
if (!connectionString || process.env.CI !== 'true') throw new Error('Run source lock tests only in disposable CI');
const parsed = new URL(connectionString);
if (!['localhost', '127.0.0.1'].includes(parsed.hostname) || parsed.pathname !== '/iron_bro_test')
    throw new Error('Source lock tests require disposable loopback iron_bro_test');

test('source changes take the scoring advisory lock before set and signal FK row locks', async () => {
    const pool = new pg.Pool({ connectionString, max: 4 });
    const admin = await pool.connect();
    const tag = randomUUID().replaceAll('-', '');
    let setId;
    let signalId;
    let firstSourceId;
    let secondSourceId;

    async function expectEarlyAdvisoryLock(query, params, table, rowId) {
        const holder = await pool.connect();
        const writer = await pool.connect();
        const observer = await pool.connect();
        let writing;
        try {
            const pid = (await writer.query('SELECT pg_backend_pid() AS pid')).rows[0].pid;
            await holder.query('BEGIN');
            await holder.query('SELECT pg_advisory_xact_lock(47653, 1)');
            writing = writer.query(query, params);

            let waiting = false;
            for (let attempt = 0; attempt < 120; attempt++) {
                const state = await observer.query(
                    'SELECT wait_event_type, wait_event FROM pg_stat_activity WHERE pid=$1',
                    [pid],
                );
                if (state.rows[0]?.wait_event_type === 'Lock' && state.rows[0]?.wait_event === 'advisory') {
                    waiting = true;
                    break;
                }
                await new Promise((resolve) => setTimeout(resolve, 25));
            }
            assert.equal(waiting, true, 'the writer must wait on the advisory lock');

            // Simulate report's next step. This succeeds only when the writer has
            // NOT already acquired the referenced set/signal KEY SHARE row lock.
            const locked = await holder.query('SELECT id FROM "' + table + '" WHERE id=$1 FOR UPDATE NOWAIT', [rowId]);
            assert.equal(locked.rows.length, 1);
        } finally {
            await holder.query('ROLLBACK').catch(() => undefined);
            if (writing) await writing;
            observer.release();
            writer.release();
            holder.release();
        }
    }

    try {
        setId = (
            await admin.query('INSERT INTO signal_sets (slug,name,type) VALUES($1,$2,$3) RETURNING id', [
                'source-lock-set-' + tag,
                'Source lock order test',
                'other',
            ])
        ).rows[0].id;
        signalId = (
            await admin.query(
                'INSERT INTO signals(slug,name,summary,source,category,areas,problem,consequences,detection,recommendations,exceptions) ' +
                    "VALUES($1,'Source lock signal','Source lock regression','human','CDQ',ARRAY['backend']::signal_area[],'p','c','d','r','e') RETURNING id",
                ['source-lock-signal-' + tag],
            )
        ).rows[0].id;
        firstSourceId = (
            await admin.query('INSERT INTO sources(type,title,url) VALUES($1,$2,$3) RETURNING id', [
                'article',
                'Source lock test one',
                'https://example.org/lock-one/' + tag,
            ])
        ).rows[0].id;
        secondSourceId = (
            await admin.query('INSERT INTO sources(type,title,url) VALUES($1,$2,$3) RETURNING id', [
                'article',
                'Source lock test two',
                'https://example.org/lock-two/' + tag,
            ])
        ).rows[0].id;

        // A BEFORE ROW UPDATE trigger is not early enough: PostgreSQL locks
        // the target Source tuple before running row-level trigger functions.
        const triggerKinds = await admin.query(`
            SELECT tgname, (tgtype & 1) = 0 AS statement_level
            FROM pg_trigger
            WHERE tgname IN (
                'sources_acquire_scoring_lock_before_write',
                'signal_sources_acquire_scoring_lock_before_write'
            )
        `);
        assert.equal(triggerKinds.rows.length, 2);
        assert.ok(triggerKinds.rows.every((row) => row.statement_level));

        await expectEarlyAdvisoryLock(
            'UPDATE sources SET affiliations=$1::uuid[] WHERE id=$2',
            [[setId], firstSourceId],
            'signal_sets',
            setId,
        );
        await expectEarlyAdvisoryLock(
            'UPDATE sources SET affiliations=$1::uuid[] WHERE id=$2',
            [[setId], firstSourceId],
            'sources',
            firstSourceId,
        );
        await expectEarlyAdvisoryLock(
            'INSERT INTO signal_sources(signal_id,source_id) VALUES($1,$2)',
            [signalId, secondSourceId],
            'signals',
            signalId,
        );
        assert.equal(
            (await admin.query('SELECT count(*) FROM signal_sources WHERE signal_id=$1', [signalId])).rows[0].count,
            '1',
        );

        // Array affiliations are not protected by a native FK. Check the
        // explicit guard, including failed writes leaving memberships intact.
        await assert.rejects(
            admin.query('UPDATE sources SET affiliations=$1::uuid[] WHERE id=$2', [[setId, setId], secondSourceId]),
            /Source affiliations must be unique/,
        );
        await assert.rejects(
            admin.query('UPDATE sources SET affiliations=$1::uuid[] WHERE id=$2', [[randomUUID()], secondSourceId]),
            /Source affiliations must be unique/,
        );
        await assert.rejects(
            admin.query('UPDATE sources SET affiliations=$1::uuid[] WHERE id=$2', [['not-a-uuid'], secondSourceId]),
            { code: '22P02' },
        );

        // The existing source link must propagate membership, and removing
        // the affiliation later must not delete the historical membership.
        // Exercise the SECURITY DEFINER source-affiliation path with a scored
        // member: it must refresh all current materialized set dimensions.
        await admin.query('UPDATE signals SET consensus_score=75 WHERE id=$1', [signalId]);
        await admin.query('UPDATE sources SET affiliations=$1::uuid[] WHERE id=$2', [[setId], secondSourceId]);
        assert.equal(
            (
                await admin.query('SELECT count(*) FROM signal_set_members WHERE set_id=$1 AND signal_id=$2', [
                    setId,
                    signalId,
                ])
            ).rows[0].count,
            '1',
        );
        assert.equal(
            (await admin.query('SELECT consensus_score FROM signal_sets WHERE id=$1', [setId])).rows[0]
                .consensus_score,
            75,
            'Source affiliation must refresh the member Consensus average',
        );
        await assert.rejects(
            admin.query('DELETE FROM signal_sets WHERE id=$1', [setId]),
            /Cannot delete a Signal Set referenced in source affiliations/,
        );
        await admin.query('UPDATE sources SET affiliations=$1::uuid[] WHERE id=$2', [[], secondSourceId]);
        assert.equal(
            (
                await admin.query('SELECT count(*) FROM signal_set_members WHERE set_id=$1 AND signal_id=$2', [
                    setId,
                    signalId,
                ])
            ).rows[0].count,
            '1',
            'unaffiliating a source must never remove an earned membership',
        );
    } finally {
        try {
            if (firstSourceId || secondSourceId) {
                await admin.query('DELETE FROM signal_sources WHERE source_id=ANY($1::uuid[])', [
                    [firstSourceId, secondSourceId].filter(Boolean),
                ]);
                await admin.query('DELETE FROM sources WHERE id=ANY($1::uuid[])', [
                    [firstSourceId, secondSourceId].filter(Boolean),
                ]);
            }
            if (setId) await admin.query('DELETE FROM signal_sets WHERE id=$1', [setId]);
            if (signalId) await admin.query('DELETE FROM signals WHERE id=$1', [signalId]);
        } finally {
            admin.release();
            await pool.end();
        }
    }
});
