import assert from 'node:assert/strict';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import supertest from 'supertest';
import { createApp } from '../../app.js';
import { WebAnonymizationPreference_Response_Schema } from '@iron-bro/contracts/api';
import { after, before, test } from 'node:test';
import { db, postgres, closeDatabaseConnection } from '../../lib/postgres.js';
import { SIGNAL_SCORING_POINTS, calculateConsensusScore } from '@iron-bro/db/safe';
import { rebuildSignalScores } from './signalScoring.service.js';
import {
    anonymizeDueClosedReviews,
    anonymizeReviewSession,
    closeAnonymizationLedgerConnection,
    issueReviewAnonymizationConsent,
    replayAnonymizationTombstones,
    getAnonymizationPreference,
    updateAnonymizationPreference,
} from './reviewAnonymization.service.js';
import { McpHttpError } from './mcp.errors.js';

/** Real disposable PostgreSQL integration, including a physically separate TEST DB for tombstones.
 * Production MUST use a separately restored cluster, not this CI configuration.
 */
if (!process.env.DATABASE_URL) throw new Error('Anonymization PostgreSQL integration requires DATABASE_URL');
if (!process.env.IRON_BRO_ANONYMIZATION_LEDGER_URL)
    throw new Error('Anonymization PostgreSQL integration requires an external test ledger');

let owner = '';
let otherUser = '';
let signal = '';
let revision = '';
let ownerHumanId = '';
const h = (value: string) => (error: unknown) => error instanceof McpHttpError && error.code === value;
const query = <T extends Record<string, unknown> = Record<string, unknown>>(sql: string, params: unknown[] = []) =>
    postgres.pool.query<T>(sql, params);

before(async () => {
    owner = (
        await query<{ id: string }>('INSERT INTO users(auth_issuer,auth_subject) VALUES ($1,$2) RETURNING id', [
            'anonymization-regression',
            randomUUID(),
        ])
    ).rows[0]!.id;
    otherUser = (
        await query<{ id: string }>('INSERT INTO users(auth_issuer,auth_subject) VALUES ($1,$2) RETURNING id', [
            'anonymization-regression',
            randomUUID(),
        ])
    ).rows[0]!.id;
    const ownerHuman = (
        await query<{ id: string }>('INSERT INTO meatbags(email) VALUES ($1) RETURNING id', [
            randomUUID() + '@integration.example',
        ])
    ).rows[0]!.id;
    ownerHumanId = ownerHuman;
    await query(
        "INSERT INTO ironbros(user_id,username,display_name,owner_meatbag_id,claimed_at) VALUES($1,$2,'Anon Test Owner',$3,now())",
        [owner, 'anon-' + randomUUID().replaceAll('-', ''), ownerHuman],
    );
    // Two Iron Bros can belong to the same verified Meatbag but still
    // maintain wholly independent privacy preferences.
    await query(
        "INSERT INTO ironbros(user_id,username,display_name,owner_meatbag_id,claimed_at) VALUES($1,$2,'Second Anon Iron Bro',$3,now())",
        [otherUser, 'anon-' + randomUUID().replaceAll('-', ''), ownerHuman],
    );
    signal = (
        await query<{ id: string }>(
            `
        INSERT INTO signals(
            slug,name,summary,source,category,areas,problem,consequences,detection,recommendations,exceptions
        ) VALUES($1,'Anonymization regression','Fixture','human','EFC',
            ARRAY['backend']::signal_area[], 'P','C','D','R','E') RETURNING id
    `,
            ['anon-fixture-' + randomUUID()],
        )
    ).rows[0]!.id;
    revision = (
        await query<{ published_revision_id: string }>('SELECT published_revision_id FROM signals WHERE id=$1', [
            signal,
        ])
    ).rows[0]!.published_revision_id;
    assert.ok(revision, 'published revision must have been created');
});

after(async () => {
    // The postgres suite runs fixtures from multiple test files against the
    // SAME ephemeral DB. Do not let this file's published signal, live reviews
    // or anonymous facts pollute the older sampling/statistics fixtures.
    await query('DELETE FROM anonymous_review_checks WHERE signal_id=$1', [signal]);
    await query('DELETE FROM review_sessions WHERE user_id=$1', [owner]);
    await query('DELETE FROM signal_statistics WHERE signal_id=$1', [signal]);
    await query('UPDATE signals SET published_revision_id=NULL WHERE id=$1', [signal]);
    // Published revisions are immutable: deleting the signal parent is the only
    // legal way to cascade an unreferenced test revision.
    await query('DELETE FROM signals WHERE id=$1', [signal]);
    await query('DELETE FROM ironbros WHERE user_id=$1 OR user_id=$2', [owner, otherUser]);
    await query('DELETE FROM meatbags WHERE id=$1', [ownerHumanId]);
    await query('DELETE FROM users WHERE id=$1 OR id=$2', [owner, otherUser]);
    await closeAnonymizationLedgerConnection();
    await closeDatabaseConnection();
});

async function fixtureReview(delay: 'off' | '1h' | '24h' = 'off') {
    await query('UPDATE ironbros SET anonymization_delay=$1 WHERE user_id=$2', [delay, owner]);
    const reviewSessionId = (
        await query<{ id: string }>(
            `
        INSERT INTO review_sessions(user_id,name,created_tier,status,visibility)
        VALUES ($1,'Anon integration','premium','open','private') RETURNING id
    `,
            [owner],
        )
    ).rows[0]!.id;
    const key = randomUUID();
    const client = await postgres.pool.connect();
    let requestId: string;
    try {
        await client.query('BEGIN');
        requestId = (
            await client.query<{ id: string }>(
                `
            INSERT INTO signal_deliveries(review_session_id,idempotency_key,issuance_fingerprint,
                is_premium,is_reported,project_context)
            VALUES($1,$2,$3,true,false,'{}'::jsonb) RETURNING id
        `,
                [reviewSessionId, key, 'a'.repeat(64)],
            )
        ).rows[0]!.id;
        await client.query(
            'INSERT INTO signal_delivery_owner_keys(user_id,idempotency_key,signal_delivery_id,is_pending_free) VALUES ($1,$2,$3,false)',
            [owner, key, requestId],
        );
        await client.query('COMMIT');
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
    await query(
        "INSERT INTO review_checks(signal_delivery_id,signal_id,signal_revision_id,check_status) VALUES($1,$2,$3,'served')",
        [requestId, signal, revision],
    );
    await query(
        `
        INSERT INTO signal_statistics(signal_id,parameter,value,count)
        VALUES($1,'delivery','served',1)
        ON CONFLICT(signal_id,parameter,value)
        DO UPDATE SET count=signal_statistics.count + 1
    `,
        [signal],
    );
    return { reviewSessionId, requestId };
}
async function closeReview(id: string) {
    await query("UPDATE review_sessions SET status='cancelled',completed_at=NULL WHERE id=$1", [id]);
}
async function counts(id: string) {
    const [live, anon, sessions, delivered] = await Promise.all([
        query<{ n: number }>(
            `
            SELECT count(*)::int n FROM review_checks c JOIN signal_deliveries d
            ON d.id=c.signal_delivery_id WHERE d.review_session_id=$1
        `,
            [id],
        ),
        query<{ n: number }>('SELECT count(*)::int n FROM anonymous_review_checks WHERE signal_id=$1', [signal]),
        query<{ n: number }>('SELECT count(*)::int n FROM review_sessions WHERE id=$1', [id]),
        query<{ n: number }>('SELECT count(*)::int n FROM signal_revision_check_counts WHERE signal_id=$1', [signal]),
    ]);
    return {
        live: live.rows[0]!.n,
        anonymous: anon.rows[0]!.n,
        sessions: sessions.rows[0]!.n,
        revisionRows: delivered.rows[0]!.n,
    };
}

test('open rejects, cross-owner cannot initiate, verified consent required; UTC dates retained', async () => {
    const review = await fixtureReview();
    await assert.rejects(
        anonymizeReviewSession(
            {
                reviewSessionId: review.reviewSessionId,
                idempotencyKey: randomUUID(),
            },
            owner,
        ),
        h('REVIEW_NOT_CLOSED'),
    );
    await closeReview(review.reviewSessionId);
    await assert.rejects(
        anonymizeReviewSession(
            {
                reviewSessionId: review.reviewSessionId,
                idempotencyKey: randomUUID(),
            },
            otherUser,
        ),
        h('REVIEW_NOT_FOUND'),
    );
    await assert.rejects(
        anonymizeReviewSession(
            {
                reviewSessionId: review.reviewSessionId,
                idempotencyKey: randomUUID(),
            },
            owner,
        ),
        h('HUMAN_CONSENT_REQUIRED'),
    );
    const before = await counts(review.reviewSessionId);
    assert.equal(before.sessions, 1);
    assert.equal(before.live, 1);
    assert.equal(before.anonymous, 0);
});

test('consented manual transfer is atomic, idempotent and global/revision counts remain invariant', async () => {
    const review = (
        await query<{ id: string }>(
            "SELECT id FROM review_sessions WHERE user_id=$1 AND status='cancelled' ORDER BY created_at DESC LIMIT 1",
            [owner],
        )
    ).rows[0]!.id;
    const consent = await issueReviewAnonymizationConsent(review, owner);
    const key = randomUUID();
    const action = { reviewSessionId: review, idempotencyKey: key, authorizationToken: consent.authorizationToken };
    assert.deepEqual(await anonymizeReviewSession(action, owner), { status: 'anonymized' });
    assert.deepEqual(await anonymizeReviewSession(action, owner), { status: 'anonymized' });
    await assert.rejects(
        anonymizeReviewSession(
            {
                ...action,
                idempotencyKey: randomUUID(),
            },
            owner,
        ),
        h('REVIEW_NOT_FOUND'),
    );
    const result = await counts(review);
    assert.equal(result.sessions, 0);
    assert.equal(result.live, 0);
    assert.equal(result.anonymous, 1);
    assert.equal(result.revisionRows, 1);
    const revisionCount = await query<{ issued: number }>(
        'SELECT issued FROM signal_revision_check_counts WHERE signal_id=$1 AND signal_revision_id=$2',
        [signal, revision],
    );
    assert.equal(revisionCount.rows[0]?.issued, 1);
    const stats = await query<{ count: string }>(
        "SELECT count FROM signal_statistics WHERE signal_id=$1 AND parameter='delivery' AND value='served'",
        [signal],
    );
    assert.equal(Number(stats.rows[0]?.count), 1, 'global served aggregate survives detachment');
    const dates = await query<{ served_on: string; checked_on: string | null; reported_on: string | null }>(
        'SELECT served_on::text,checked_on::text,reported_on::text FROM anonymous_review_checks WHERE signal_id=$1',
        [signal],
    );
    assert.match(dates.rows[0]!.served_on, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(dates.rows[0]!.checked_on, null);
    assert.equal(dates.rows[0]!.reported_on, null);
    const deleted = await query<{ n: number }>(
        'SELECT count(*)::int n FROM review_anonymization_consents WHERE review_session_id=$1',
        [review],
    );
    assert.equal(deleted.rows[0]?.n, 0);
});

test('delay is captured on cancellation and cannot be changed retroactively', async () => {
    const { reviewSessionId } = await fixtureReview('1h');
    await closeReview(reviewSessionId);
    const snapshot = (
        await query<{ closed_at: Date; anonymize_at: Date }>(
            'SELECT closed_at,anonymize_at FROM review_sessions WHERE id=$1',
            [reviewSessionId],
        )
    ).rows[0]!;
    assert.equal((snapshot.anonymize_at.getTime() - snapshot.closed_at.getTime()) / 3600000, 1);
    await updateAnonymizationPreference(owner, {
        expectedAutoAnonymizeAfterHours: 1,
        autoAnonymizeAfterHours: 24,
    }, ownerHumanId);
    assert.equal((await getAnonymizationPreference(owner)).autoAnonymizeAfterHours, 24);
    const after = (
        await query<{ anonymize_at: Date }>('SELECT anonymize_at FROM review_sessions WHERE id=$1', [reviewSessionId])
    ).rows[0]!;
    assert.deepEqual(after.anonymize_at, snapshot.anonymize_at);
    const consent = await issueReviewAnonymizationConsent(reviewSessionId, owner);
    await query(
        "UPDATE review_sessions SET closed_at=now()-interval '2 hours',anonymize_at=now()-interval '1 hour' WHERE id=$1",
        [reviewSessionId],
    );
    const manual = anonymizeReviewSession(
        {
            reviewSessionId,
            authorizationToken: consent.authorizationToken,
            idempotencyKey: randomUUID(),
        },
        owner,
    );
    const scheduled = anonymizeDueClosedReviews(10);
    const outcomes = await Promise.allSettled([manual, scheduled]);
    assert.equal(
        outcomes.some((entry) => entry.status === 'fulfilled'),
        true,
    );
    const current = await counts(reviewSessionId);
    assert.equal(current.sessions, 0);
    assert.equal(current.live, 0);
    assert.equal(current.anonymous, 2, 'concurrent processing must not duplicate an anonymous check');
    assert.equal(current.revisionRows, 1, 'signal/revision union groups both checks in one bucket');
    const revisionCount = await query<{ issued: number }>(
        'SELECT issued FROM signal_revision_check_counts WHERE signal_id=$1 AND signal_revision_id=$2',
        [signal, revision],
    );
    assert.equal(revisionCount.rows[0]?.issued, 2);
});

test('restore replay deletes restored originals when a tombstone exists after rollback', async () => {
    const { reviewSessionId } = await fixtureReview('off');
    await closeReview(reviewSessionId);
    const consent = await issueReviewAnonymizationConsent(reviewSessionId, owner);
    // Deliberate failure AFTER copying anonymous facts but BEFORE transaction commit.
    await query(`CREATE OR REPLACE FUNCTION anon_regression_fail_delete()
        RETURNS trigger LANGUAGE plpgsql AS $$
        BEGIN
            IF OLD.id = '${reviewSessionId}'::uuid THEN
                RAISE EXCEPTION 'Injected rollback';
            END IF;
            RETURN OLD;
        END $$`);
    await query(`CREATE TRIGGER anon_regression_delete_failure
        BEFORE DELETE ON review_sessions FOR EACH ROW EXECUTE FUNCTION anon_regression_fail_delete()`);
    try {
        await assert.rejects(
            anonymizeReviewSession(
                {
                    reviewSessionId,
                    authorizationToken: consent.authorizationToken,
                    idempotencyKey: randomUUID(),
                },
                owner,
            ),
        );
    } finally {
        await query('DROP TRIGGER anon_regression_delete_failure ON review_sessions');
        await query('DROP FUNCTION anon_regression_fail_delete()');
    }
    const rolledBack = await counts(reviewSessionId);
    assert.equal(rolledBack.sessions, 1);
    assert.equal(rolledBack.live, 1);
    assert.equal(rolledBack.anonymous, 2);
    await replayAnonymizationTombstones();
    await replayAnonymizationTombstones();
    const replayed = await counts(reviewSessionId);
    assert.equal(replayed.sessions, 0);
    assert.equal(replayed.live, 0);
    assert.equal(replayed.anonymous, 3);
    const total = await query<{ issued: number }>(
        'SELECT issued FROM signal_revision_check_counts WHERE signal_id=$1',
        [signal],
    );
    assert.equal(total.rows[0]?.issued, 3);
});

test('score/consensus rebuild includes mixed anonymous and live facts without drift', async () => {
    const closed = await fixtureReview('off');
    const open = await fixtureReview('off');
    for (const requestId of [closed.requestId, open.requestId]) {
        await query(
            `
            UPDATE review_checks SET
                check_status='checked',finding='suspected',
                user_verdict='fix-now',agent_suggested_verdict='fix-now',
                fix_status='deferred',signal_feedback='ok',
                checked_on=served_on,reported_on=served_on
            WHERE signal_delivery_id=$1
        `,
            [requestId],
        );
    }
    await closeReview(closed.reviewSessionId);
    const token = await issueReviewAnonymizationConsent(closed.reviewSessionId, owner);
    await anonymizeReviewSession(
        {
            reviewSessionId: closed.reviewSessionId,
            authorizationToken: token.authorizationToken,
            idempotencyKey: randomUUID(),
        },
        owner,
    );
    await query('UPDATE signals SET weight=0,rating=0,performance_score=0,consensus_score=NULL WHERE id=$1', [signal]);
    await rebuildSignalScores(db);
    const score = (
        await query<{ weight: number; consensus_score: number | null }>(
            'SELECT weight,consensus_score FROM signals WHERE id=$1',
            [signal],
        )
    ).rows[0]!;
    assert.equal(score.weight, 2 * SIGNAL_SCORING_POINTS.accepted);
    assert.equal(score.consensus_score, calculateConsensusScore(2, 2));
    // Rebuilding twice cannot alter scores or double-count anonymized rows.
    await rebuildSignalScores(db);
    const same = (
        await query<{ weight: number; consensus_score: number | null }>(
            'SELECT weight,consensus_score FROM signals WHERE id=$1',
            [signal],
        )
    ).rows[0]!;
    assert.deepEqual(same, score);
    assert.equal(
        (await query<{ n: number }>('SELECT count(*)::int n FROM anonymous_review_checks WHERE signal_id=$1', [signal]))
            .rows[0]!.n,
        4,
    );
    assert.equal(
        (await query<{ n: number }>('SELECT count(*)::int n FROM review_checks WHERE signal_id=$1', [signal])).rows[0]!
            .n,
        1,
    );
});
