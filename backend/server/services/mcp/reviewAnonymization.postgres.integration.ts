import assert from 'node:assert/strict';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import supertest from 'supertest';
import { createApp } from '../../app.js';
import { WebAnonymizationPreference_Response_Schema, readPortableReview } from '@iron-bro/contracts/api';
import { after, before, test } from 'node:test';
import { db, postgres, closeDatabaseConnection } from '../../lib/postgres.js';
import { SIGNAL_SCORING_POINTS, calculateConsensusScore } from '@iron-bro/db/safe';
import { rebuildSignalScores } from './signalScoring.service.js';
import { rebuildReviewSessionStatistics } from './reviewSessionStatistics.service.js';
import { getReviewSessionResults, exportClosedReviewJson } from './reviewResults.service.js';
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
let otherHumanId = '';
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
    // One owner per Iron Bro; independent preferences live on independently owned accounts.
    otherHumanId = (
        await query<{ id: string }>('INSERT INTO meatbags(email) VALUES ($1) RETURNING id', [
            randomUUID() + '@integration.example',
        ])
    ).rows[0]!.id;
    await query(
        "INSERT INTO ironbros(user_id,username,display_name,owner_meatbag_id,claimed_at) VALUES($1,$2,'Second Anon Iron Bro',$3,now())",
        [otherUser, 'anon-' + randomUUID().replaceAll('-', ''), otherHumanId],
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
    await query('DELETE FROM meatbags WHERE id=$1 OR id=$2', [ownerHumanId, otherHumanId]);
    await query('DELETE FROM users WHERE id=$1 OR id=$2', [owner, otherUser]);
    await closeAnonymizationLedgerConnection();
    await closeDatabaseConnection();
});

async function fixtureReview(delay: 'off' | '1h' | '24h' = 'off') {
    await query('UPDATE ironbros SET anonymization_delay=$1 WHERE user_id=$2', [delay, owner]);
    const reviewSessionId = (
        await query<{ id: string }>(
            `
        INSERT INTO review_sessions(user_id,name,created_tier,status,visibility,selection_snapshot)
        VALUES ($1,'Anon integration','premium','open','private','{}'::jsonb) RETURNING id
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
    await assert.rejects(
        issueReviewAnonymizationConsent(review, owner, randomUUID()),
        h('HUMAN_OWNER_CHANGED'),
        'An OTP confirmed for a different owner must never mint an irreversible consent capability',
    );
    const consent = await issueReviewAnonymizationConsent(review, owner, ownerHumanId);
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
    await updateAnonymizationPreference(
        owner,
        {
            expectedAutoAnonymizeAfterHours: 1,
            autoAnonymizeAfterHours: 24,
        },
        ownerHumanId,
    );
    assert.equal((await getAnonymizationPreference(owner)).autoAnonymizeAfterHours, 24);
    const after = (
        await query<{ anonymize_at: Date }>('SELECT anonymize_at FROM review_sessions WHERE id=$1', [reviewSessionId])
    ).rows[0]!;
    assert.deepEqual(after.anonymize_at, snapshot.anonymize_at);
    const consent = await issueReviewAnonymizationConsent(reviewSessionId, owner, ownerHumanId);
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
    const consent = await issueReviewAnonymizationConsent(reviewSessionId, owner, ownerHumanId);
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
    await closeReview(closed.reviewSessionId); // A second review cannot start until the first is closed.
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
    const token = await issueReviewAnonymizationConsent(closed.reviewSessionId, owner, ownerHumanId);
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
    await closeReview(open.reviewSessionId); // Release the one-open-owner invariant for later tests.
});

/**
 * Real PostgreSQL + Express + hashed browser sessions + one-use human OTP.
 * Mocks only the outbound email transport; no bypassing the step-up or policy
 * service, and no stubbed persistence. Independent Meatbags own separate Iron Bros.
 */
test('disabled anonymization never exposes an inactive retention timer or accepts preferences', async () => {
    const original = process.env.IRON_BRO_ANONYMIZATION_ENABLED;
    process.env.IRON_BRO_ANONYMIZATION_ENABLED = '0';
    try {
        await assert.rejects(getAnonymizationPreference(owner), h('ANONYMIZATION_LEDGER_UNAVAILABLE'));
        await assert.rejects(
            updateAnonymizationPreference(
                owner,
                { autoAnonymizeAfterHours: 1, expectedAutoAnonymizeAfterHours: null },
                ownerHumanId,
            ),
            h('ANONYMIZATION_LEDGER_UNAVAILABLE'),
        );
    } finally {
        if (original === undefined) delete process.env.IRON_BRO_ANONYMIZATION_ENABLED;
        else process.env.IRON_BRO_ANONYMIZATION_ENABLED = original;
    }
});

test('merged #242 Privacy GET/PUT: separate Iron Bros, OTP, CAS, schedule and ownership', async () => {
    const app = createApp();
    const issueBrowserSession = async (userId: string) => {
        const bearer = 'ibh_' + randomBytes(32).toString('base64url');
        const verifiedOwner = await query<{ owner_meatbag_id: string }>(
            'SELECT owner_meatbag_id FROM ironbros WHERE user_id=$1',
            [userId],
        );
        await query(
            "INSERT INTO meatbag_sessions(meatbag_id,token_hash,expires_at) VALUES ($1,$2,now()+interval '1 hour')",
            [verifiedOwner.rows[0]!.owner_meatbag_id, createHash('sha256').update(bearer).digest('hex')],
        );
        return bearer;
    };
    const firstBearer = await issueBrowserSession(owner);
    const secondBearer = await issueBrowserSession(otherUser);
    const auth = (bearer: string) => ({ Authorization: 'Bearer ' + bearer });
    const api = '/api/web/privacy/anonymization';
    await query("UPDATE ironbros SET anonymization_delay='off' WHERE user_id=$1 OR user_id=$2", [owner, otherUser]);
    const historical = await fixtureReview('off');
    await closeReview(historical.reviewSessionId);
    const forbidden = await supertest(app).get(api);
    assert.equal(forbidden.status, 401);
    const initial = await supertest(app).get(api).set(auth(firstBearer));
    assert.equal(initial.status, 200);
    assert.deepEqual(WebAnonymizationPreference_Response_Schema.parse(initial.body), {
        ironbroId: owner,
        autoAnonymizeAfterHours: null,
        upcomingClosedReviews: [],
    });
    const otherInitial = await supertest(app).get(api).set(auth(secondBearer));
    assert.equal(otherInitial.status, 200);
    assert.equal(otherInitial.body.ironbroId, otherUser);
    assert.equal(otherInitial.body.autoAnonymizeAfterHours, null);
    assert.equal(
        (
            await supertest(app).put(api).set(auth(firstBearer)).send({
                autoAnonymizeAfterHours: 4,
                expectedAutoAnonymizeAfterHours: null,
            })
        ).status,
        403,
        'a browser bearer cannot change preferences without human OTP',
    );

    const oldEnv = {
        apiKey: process.env.IRON_BRO_RESEND_API_KEY,
        sender: process.env.IRON_BRO_EMAIL_FROM,
        pepper: process.env.IRON_BRO_CLAIM_OTP_PEPPER,
    };
    const fetchBefore = globalThis.fetch;
    process.env.IRON_BRO_RESEND_API_KEY = 'only-used-in-ci-regression';
    process.env.IRON_BRO_EMAIL_FROM = 'ironbro@example.test';
    process.env.IRON_BRO_CLAIM_OTP_PEPPER = 'human-otp-test-pepper-longer-than-32-characters';
    let otp = '';
    globalThis.fetch = (async (_url, init) => {
        const outbound = JSON.parse(String(init?.body)) as { text: string };
        const match = / is (\d{8})\n/.exec(outbound.text);
        assert.ok(match, 'a human owner code was sent to the email transport');
        otp = match[1]!;
        return Response.json({ id: 'mock-accepted' });
    }) as typeof fetch;
    try {
        const approve = async (payload: {
            autoAnonymizeAfterHours: null | 1 | 4 | 6 | 8 | 12 | 24;
            expectedAutoAnonymizeAfterHours: null | 1 | 4 | 6 | 8 | 12 | 24;
        }) => {
            const action = 'anonymization-update';
            const challenge = await supertest(app)
                .post('/api/web/security/step-up-challenges')
                .set(auth(firstBearer))
                .send({ action, payload });
            assert.equal(challenge.status, 200, JSON.stringify(challenge.body));
            const confirmed = await supertest(app)
                .post('/api/web/security/step-up-verify')
                .set(auth(firstBearer))
                .send({ challengeId: challenge.body.challengeId, code: otp, action, payload });
            assert.equal(confirmed.status, 200, JSON.stringify(confirmed.body));
            return confirmed.body.stepUpToken as string;
        };
        const payload = { autoAnonymizeAfterHours: 4 as const, expectedAutoAnonymizeAfterHours: null };
        const proof = await approve(payload);
        // A different Meatbag may not consume another owner's session-scoped proof.
        const wrongSession = await supertest(app)
            .put(api)
            .set(auth(secondBearer))
            .set('x-ironbro-human-stepup', proof)
            .send(payload);
        assert.equal(wrongSession.status, 403);
        const changed = await supertest(app)
            .put(api)
            .set(auth(firstBearer))
            .set('x-ironbro-human-stepup', proof)
            .send(payload);
        assert.equal(changed.status, 200, JSON.stringify(changed.body));
        assert.equal(WebAnonymizationPreference_Response_Schema.parse(changed.body).autoAnonymizeAfterHours, 4);
        assert.equal((await supertest(app).get(api).set(auth(secondBearer))).body.autoAnonymizeAfterHours, null);
        // Pre-existing completed/cancelled reviews retain their close-time
        // snapshot: enabling a timer never retroactively modifies them.
        const oldClosed = await query<{ anonymize_at: Date | null }>(
            'SELECT anonymize_at FROM review_sessions WHERE id=$1',
            [historical.reviewSessionId],
        );
        assert.equal(oldClosed.rows[0]?.anonymize_at, null);
        const planned = (
            await query<{ id: string }>(
                "INSERT INTO review_sessions(user_id,name,created_tier,status,visibility,selection_snapshot) VALUES ($1,'Future-close review','premium','open','private','{}'::jsonb) RETURNING id",
                [owner],
            )
        ).rows[0]!.id;
        await closeReview(planned);
        const schedule = await supertest(app).get(api).set(auth(firstBearer));
        assert.equal(schedule.status, 200);
        const values = WebAnonymizationPreference_Response_Schema.parse(schedule.body);
        assert.equal(values.ironbroId, owner);
        const upcoming = values.upcomingClosedReviews.find((row) => row.reviewSessionId === planned);
        assert.ok(upcoming);
        assert.equal(upcoming.status, 'cancelled');
        assert.equal(upcoming.name, 'Future-close review');
        assert.match(upcoming.anonymizeAt, /^\d{4}-\d{2}-\d{2}T/);
        const stored = (
            await query<{ closed_at: Date; anonymize_at: Date }>(
                'SELECT closed_at,anonymize_at FROM review_sessions WHERE id=$1',
                [planned],
            )
        ).rows[0]!;
        assert.equal(stored.anonymize_at.getTime() - stored.closed_at.getTime(), 4 * 60 * 60 * 1000);
        assert.equal(
            values.upcomingClosedReviews.some((row) => row.reviewSessionId === historical.reviewSessionId),
            false,
        );

        // Must still validate against the latest value *after* OTP approval.
        const staleProof = await approve(payload);
        const stale = await supertest(app)
            .put(api)
            .set(auth(firstBearer))
            .set('x-ironbro-human-stepup', staleProof)
            .send(payload);
        assert.equal(stale.status, 409);
        assert.equal(stale.body.code, 'ANONYMIZATION_POLICY_CONFLICT');
        const replay = await supertest(app)
            .put(api)
            .set(auth(firstBearer))
            .set('x-ironbro-human-stepup', proof)
            .send(payload);
        assert.equal(replay.status, 403, 'an already-consumed proof cannot be replayed');
        const otherSchedule = await supertest(app).get(api).set(auth(secondBearer));
        assert.equal(otherSchedule.body.upcomingClosedReviews.length, 0);
    } finally {
        globalThis.fetch = fetchBefore;
        if (oldEnv.apiKey === undefined) delete process.env.IRON_BRO_RESEND_API_KEY;
        else process.env.IRON_BRO_RESEND_API_KEY = oldEnv.apiKey;
        if (oldEnv.sender === undefined) delete process.env.IRON_BRO_EMAIL_FROM;
        else process.env.IRON_BRO_EMAIL_FROM = oldEnv.sender;
        if (oldEnv.pepper === undefined) delete process.env.IRON_BRO_CLAIM_OTP_PEPPER;
        else process.env.IRON_BRO_CLAIM_OTP_PEPPER = oldEnv.pepper;
    }
});

test('real PostgreSQL owner results → current JSON → anonymization → closed access denial → preserved facts', async () => {
    const { reviewSessionId } = await fixtureReview('off');
    await closeReview(reviewSessionId);
    await db.transaction(async (tx) => rebuildReviewSessionStatistics(tx, reviewSessionId));
    const page = await getReviewSessionResults({ reviewSessionId, page: 1, pageSize: 10 }, owner);
    assert.equal(page.total, 1);
    assert.equal(page.review.status, 'cancelled');
    assert.equal(page.checks.length, 1);
    assert.match(page.checks[0]!.servedOn, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(page.checks[0]!.reportedOn, null);

    const exportFile = readPortableReview(JSON.parse(await exportClosedReviewJson(reviewSessionId, owner)));
    assert.equal(exportFile.review.issuedChecks, page.total);
    assert.equal(exportFile.review.pending, 1);
    assert.equal(exportFile.checks[0]!.servedOn, page.checks[0]!.servedOn);
    assert.equal(exportFile.checks[0]!.signalRevisionId, revision);
    await assert.rejects(
        getReviewSessionResults({ reviewSessionId, page: 1, pageSize: 1 }, otherUser),
        h('REVIEW_NOT_FOUND'),
    );

    const before = await counts(reviewSessionId);
    const consent = await issueReviewAnonymizationConsent(reviewSessionId, owner, ownerHumanId);
    await anonymizeReviewSession(
        { reviewSessionId, idempotencyKey: randomUUID(), authorizationToken: consent.authorizationToken },
        owner,
    );
    await assert.rejects(
        getReviewSessionResults({ reviewSessionId, page: 1, pageSize: 10 }, owner),
        h('REVIEW_NOT_FOUND'),
    );
    await assert.rejects(exportClosedReviewJson(reviewSessionId, owner), h('REVIEW_NOT_FOUND'));
    const after = await counts(reviewSessionId);
    assert.equal(after.sessions, 0);
    assert.equal(after.live, 0);
    assert.equal(after.anonymous, before.anonymous + 1);
    assert.equal(after.revisionRows, before.revisionRows);
});
