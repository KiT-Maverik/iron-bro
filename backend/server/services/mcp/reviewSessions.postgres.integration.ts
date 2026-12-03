import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import { and, eq } from 'drizzle-orm';
import { GetReviewSignals_Output_Schema } from '@iron-bro/contracts/mcp';
import {
    Users_Table, Signals_Table, PrivateSignalSets_Table, PrivateSignalSetMembers_Table,
    Subscriptions_Table, SignalDeliveries_Table, ReviewChecks_Table, SignalStatistics_Table,
} from '@iron-bro/db/restricted';
import { db, closeDatabaseConnection } from '../../lib/postgres.js';
import { deliverSignals, saveReport } from './mcp.service.js';
import { completeReviewSession, getReviewSession, getPublicReviewSummary } from './reviewSession.service.js';
import { issueReviewCiToken, getAuthenticatedCiResults } from './ciReviewToken.service.js';
import { updateReviewSharing, getReviewDetails } from '../webReview.service.js';
import { McpHttpError } from './mcp.errors.js';

if (!process.env.DATABASE_URL) throw new Error('Postgres integration tests require DATABASE_URL');

let freeUser: string;
let paidUser: string;
let stranger: string;
let racingUser: string;
let signalId: string;
let privateSetId: string;
const unavailable = (code: string) => (error: unknown) =>
    error instanceof McpHttpError && error.code === code;

const context = {
    languages: 'withheld', frameworks: 'withheld', runtimes: 'withheld',
    ecosystems: 'withheld', tools: 'withheld', agentEnvironments: 'withheld',
} as const;
const withheldCheck = (id: string) => ({
    signalId: id, checkStatus: 'withheld' as const, finding: 'withheld' as const,
    userVerdict: 'withheld' as const, fixStatus: 'withheld' as const, userNote: 'withheld',
});

before(async () => {
    const users = await db.insert(Users_Table).values(
        [0, 1, 2, 3].map(() => ({ authIssuer: 'iron-bro-db-integration', authSubject: randomUUID() })),
    ).returning({ id: Users_Table.id });
    if (users.length !== 4) throw new Error('Could not seed integration user identities');
    [freeUser, paidUser, stranger, racingUser] = users.map(user => user.id);
    signalId = randomUUID();
    await db.insert(Signals_Table).values({
        id: signalId, name: 'DB integration signal', summary: 'Integration test catalog entry',
        source: 'human', category: 'SEC', areas: ['backend'],
        problem: 'Test problem', consequences: 'Test consequence',
        detection: 'Test detection', remediation: 'Test remediation',
        exceptions: 'Test exceptions', supportingPublications: null, reporter: null,
    });
    const [set] = await db.insert(PrivateSignalSets_Table).values({
        userId: paidUser, name: 'Integration private set',
    }).returning({ id: PrivateSignalSets_Table.id });
    privateSetId = set!.id;
    await db.insert(PrivateSignalSetMembers_Table).values({ setId: privateSetId, signalId });
    await db.insert(Subscriptions_Table).values({
        userId: paidUser, provider: 'integration', providerSubscriptionId: randomUUID(),
        status: 'active', currentPeriodEnd: new Date(Date.now() + 86_400_000),
    });
});

after(async () => { await closeDatabaseConnection(); });

test('fresh-schema Free deliveries: same-key concurrency is idempotent, report gate is enforced, owner isolation holds', async () => {
    const key = randomUUID();
    const intent = { category: 'SEC' as const, idempotencyKey: key, size: 1 };
    const [firstRaw, replayRaw] = await Promise.all([
        deliverSignals(intent, freeUser, false, 'new'),
        deliverSignals(intent, freeUser, false, 'new'),
    ]);
    const first = GetReviewSignals_Output_Schema.parse(firstRaw);
    const replay = GetReviewSignals_Output_Schema.parse(replayRaw);
    assert.equal(first.requestId, replay.requestId);
    assert.equal(first.reviewSessionId, replay.reviewSessionId);
    assert.equal(first.isPremium, false);
    const [deliveries] = await db.select({ id: SignalDeliveries_Table.id })
        .from(SignalDeliveries_Table).where(eq(SignalDeliveries_Table.userId, freeUser));
    assert.equal(deliveries?.id, first.requestId);
    const checks = await db.select().from(ReviewChecks_Table)
        .where(eq(ReviewChecks_Table.signalDeliveryId, first.requestId));
    assert.equal(checks.length, 1);
    const stats = await db.select().from(SignalStatistics_Table)
        .where(eq(SignalStatistics_Table.signalId, signalId));
    assert.equal(stats.find(row => row.parameter === 'delivery' && row.value === 'served')?.count, 1);
    await assert.rejects(deliverSignals({ ...intent, idempotencyKey: randomUUID() }, freeUser, false), unavailable('REPORT_REQUIRED'));
    await assert.rejects(deliverSignals({ ...intent, category: 'CRS' }, freeUser, false, 'new'), unavailable('IDEMPOTENCY_KEY_REUSED'));
    await assert.rejects(completeReviewSession({ reviewSessionId: first.reviewSessionId! }, freeUser), unavailable('REPORT_REQUIRED'));
    await assert.rejects(getReviewSession({ reviewSessionId: first.reviewSessionId! }, stranger), unavailable('REVIEW_NOT_FOUND'));
    const sharePath = first.sharePath ?? replay.sharePath;
    assert.ok(sharePath?.startsWith('/reviews/share/'));
    await getPublicReviewSummary(sharePath.split('/').at(-1)!);
    const report = await saveReport({
        requestId: first.requestId, checks: [withheldCheck(signalId)],
        projectContext: context, company: 'withheld',
    }, freeUser);
    assert.equal(report.isReported, true);
    const finalized = await completeReviewSession({ reviewSessionId: first.reviewSessionId! }, freeUser);
    assert.equal(finalized.review.status, 'completed');
    await assert.rejects(saveReport({
        requestId: first.requestId, checks: [withheldCheck(signalId)], projectContext: {},
    }, freeUser), unavailable('REVIEW_CLOSED'));
    await updateReviewSharing(first.reviewSessionId!, freeUser, 'disable');
    await assert.rejects(getPublicReviewSummary(sharePath.split('/').at(-1)!), unavailable('REVIEW_NOT_FOUND'));
    assert.equal((await getReviewDetails(first.reviewSessionId!, freeUser)).review.visibility, 'unlisted');
});

test('two different concurrent Free keys yield one delivery, one REPORT_REQUIRED and stable replay', async () => {
    const firstKey = randomUUID();
    const secondKey = randomUUID();
    const intent = { category: 'SEC' as const, size: 1 };
    const [beforeStat] = await db.select({ count: SignalStatistics_Table.count })
        .from(SignalStatistics_Table)
        .where(and(eq(SignalStatistics_Table.signalId, signalId),
            eq(SignalStatistics_Table.parameter, 'delivery'), eq(SignalStatistics_Table.value, 'served')));
    const [a, b] = await Promise.allSettled([
        deliverSignals({ ...intent, idempotencyKey: firstKey }, racingUser, false),
        deliverSignals({ ...intent, idempotencyKey: secondKey }, racingUser, false),
    ]);
    const fulfilled = [a, b].filter((entry) => entry.status === 'fulfilled');
    const rejected = [a, b].filter((entry) => entry.status === 'rejected');
    assert.equal(fulfilled.length, 1, 'only one Free delivery can be issued');
    assert.equal(rejected.length, 1, 'the second Free delivery must be blocked');
    if (rejected[0].status !== 'rejected' || fulfilled[0].status !== 'fulfilled')
        throw new Error('Unexpected settled outcomes');
    const blocked = rejected[0].reason;
    assert.ok(blocked instanceof McpHttpError, 'must expose domain error rather than PostgreSQL 23505');
    assert.equal(blocked.status, 409);
    assert.equal(blocked.code, 'REPORT_REQUIRED');
    const winner = fulfilled[0].value;
    const winnerKey = a.status === 'fulfilled' ? firstKey : secondKey;
    assert.equal(blocked.details?.requestId, winner.requestId);
    const replay = await deliverSignals({ ...intent, idempotencyKey: winnerKey }, racingUser, false);
    assert.equal(replay.requestId, winner.requestId, 'same-key replay must bypass the Free pending gate');
    const delivered = await db.select({ id: SignalDeliveries_Table.id })
        .from(SignalDeliveries_Table).where(eq(SignalDeliveries_Table.userId, racingUser));
    assert.deepEqual(delivered.map((row) => row.id), [winner.requestId]);
    const [afterStat] = await db.select({ count: SignalStatistics_Table.count })
        .from(SignalStatistics_Table)
        .where(and(eq(SignalStatistics_Table.signalId, signalId),
            eq(SignalStatistics_Table.parameter, 'delivery'), eq(SignalStatistics_Table.value, 'served')));
    assert.equal((afterStat?.count ?? 0) - (beforeStat?.count ?? 0), 1,
        'failed issuance and replay must not double-count served signals');
});

test('active Premium owner can select a private set through Free get_signals; Free report obligation survives', async () => {
    const first = await deliverSignals({
        idempotencyKey: randomUUID(), setId: privateSetId, size: 1,
    }, paidUser, false);
    assert.equal(first.isPremium, false);
    assert.deepEqual(first.signals.map(signal => signal.id), [signalId]);
    await assert.rejects(deliverSignals({
        idempotencyKey: randomUUID(), setId: privateSetId, size: 1,
    }, paidUser, false), unavailable('REPORT_REQUIRED'));
    const report = await saveReport({
        requestId: first.requestId, checks: [withheldCheck(signalId)],
        projectContext: context, company: 'withheld',
    }, paidUser);
    assert.equal(report.isReported, true);
});

test('CI results require current subscription, including after token issuance', async () => {
    const issued = GetReviewSignals_Output_Schema.parse(await deliverSignals({
        idempotencyKey: randomUUID(), category: 'SEC', size: 1,
    }, paidUser, true, 'new'));
    const ci = await issueReviewCiToken({ reviewSessionId: issued.reviewSessionId! }, paidUser);
    const result = await getAuthenticatedCiResults(ci.token, issued.reviewSessionId!);
    assert.equal(result.state, 'incomplete');
    await db.update(Subscriptions_Table).set({ currentPeriodEnd: new Date(Date.now() - 60_000) })
        .where(eq(Subscriptions_Table.userId, paidUser));
    await assert.rejects(getAuthenticatedCiResults(ci.token, issued.reviewSessionId!), unavailable('PREMIUM_REQUIRED'));
    await assert.rejects(issueReviewCiToken({ reviewSessionId: issued.reviewSessionId! }, paidUser), unavailable('PREMIUM_REQUIRED'));
    await assert.rejects(deliverSignals({ idempotencyKey: randomUUID(), setId: privateSetId }, paidUser, false),
        unavailable('PREMIUM_REQUIRED'));
    await assert.rejects(getReviewSession({ reviewSessionId: issued.reviewSessionId! }, stranger),
        unavailable('REVIEW_NOT_FOUND'));
});
