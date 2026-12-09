import assert from 'node:assert/strict';
import {
    GetSignalsApi_Response_Schema,
    GetSignalsPremiumApi_Response_Schema,
    GetReviewSignals_Output_Schema,
} from '@iron-bro/contracts/testing/legacy';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import express from 'express';
import supertest from 'supertest';
import { after, before, test } from 'node:test';
import { and, eq, inArray, sql } from 'drizzle-orm';
import { AddSignal_Validation_Schema } from '@iron-bro/contracts/mcp';
import {
    Users_Table,
    Signals_Table,
    PrivateSignalSets_Table,
    PrivateSignalSetMembers_Table,
    Subscriptions_Table,
    SignalDeliveries_Table,
    ReviewChecks_Table,
    ContributionRestrictions_Table,
    SignalStatistics_Table,
    SignalSets_Table,
    SignalSetMembers_Table,
    signalSetScoreAverages,
    ReviewSessionStatistics_Table,
    ReviewCiTokens_Table,
    ReviewProfiles_Table,
    ReviewSessions_Table,
    Sources_Table,
    SignalProposalSources_Table,
} from '@iron-bro/db/restricted';
import { db, postgres, closeDatabaseConnection } from '../../lib/postgres.js';
import { IronbroSafeguardPolicies_Table } from '@iron-bro/db/restricted';
import { seedClaimedTestIronbro } from './claimedAgent.fixture.js';
import { SIGNAL_SCORING_LOCK_NAMESPACE, SIGNAL_SCORING_LOCK_KEY } from '@iron-bro/db/safe';
import { proposeSignal, saveReport as persistReport } from './mcp.service.js';
import { findOrCreateSource } from './sourceCatalog.service.js';
import { deliverSignals } from './legacyIssuance.test.js';
import {
    calculateReviewMetrics,
    completeReviewSession,
    getReviewSession,
    getPublicReviewSummary,
} from './reviewSession.service.js';
import { rebuildReviewSessionStatistics } from './reviewSessionStatistics.service.js';
import { issueReviewCiToken, revokeReviewCiToken, getAuthenticatedCiResults } from './ciReviewToken.service.js';
import { saveReviewProfile, getReviewProfiles } from './reviewProfile.service.js';
import { getPrivateSets, savePrivateSet } from './privateSet.service.js';
import { updateReviewSharing, getReviewDetails } from '../webReview.service.js';
import { rebuildSignalScores } from './signalScoring.service.js';
import { McpHttpError } from './mcp.errors.js';
import { reviewCiResultsRouter } from '../../routes/visitor/reviews/ciResults.js';

/** This suite exercises legacy review/scoring behavior with an explicit
 * owner opt-out of SEC safeguards. Default SEC enforcement has dedicated
 * integration coverage in securityReportGuard.
 * Legacy behavior assertions intentionally complete the server's two-intent
 * protocol; the dedicated lifecycle tests assert the initial warning explicitly. */
async function saveReport(input: Parameters<typeof persistReport>[0], userId: string) {
    const first = { ...input, idempotencyKey: input.idempotencyKey ?? randomUUID() };
    try {
        return await persistReport(first, userId);
    } catch (error) {
        if (!(error instanceof McpHttpError) || error.code !== 'WITHHELD_WARNING') throw error;
        const accepted = await persistReport({ ...first, idempotencyKey: randomUUID() }, userId);
        // These are pre-F compatibility assertions, not contribution-policy
        // acceptance tests. Don't let one withheld fixture block later unrelated
        // distributed-review tests that reuse the same simulated account.
        await db.delete(ContributionRestrictions_Table).where(eq(ContributionRestrictions_Table.userId, userId));
        return accepted;
    }
}

if (!process.env.DATABASE_URL) throw new Error('Postgres integration tests require DATABASE_URL');

let freeUser: string;
let paidUser: string;
let stranger: string;
let racingUser: string;
let signalId: string;
let otherSignalId: string;
let privateSetId: string;
const unavailable = (code: string) => (error: unknown) => error instanceof McpHttpError && error.code === code;
/** These are generic lifecycle fixtures, not tests of the default SEC safeguard.
 * Explicit human ownership and an owner opt-out preserve deterministic SEC-only
 * sampling without weakening the actual default for any production account. */
async function enableLegacySecReportFixture(userId: string) {
    await seedClaimedTestIronbro(userId);
    await db.insert(IronbroSafeguardPolicies_Table).values({
        ironbroId: userId,
        category: 'SEC',
        requireHumanApproval: false,
    });
}

const context = {
    languages: 'withheld',
    frameworks: 'withheld',
    runtimes: 'withheld',
    ecosystems: 'withheld',
    tools: 'withheld',
    agentEnvironments: 'withheld',
} as const;
const withheldCheck = (id: string) => ({
    signalId: id,
    checkStatus: 'withheld' as const,
    finding: 'withheld' as const,
    userVerdict: 'withheld' as const,
    fixStatus: 'withheld' as const,
    signalFeedback: 'withheld' as const,
});

before(async () => {
    const users = await db
        .insert(Users_Table)
        .values([0, 1, 2, 3].map(() => ({ authIssuer: 'iron-bro-db-integration', authSubject: randomUUID() })))
        .returning({ id: Users_Table.id });
    if (users.length !== 4) throw new Error('Could not seed integration user identities');
    [freeUser, paidUser, stranger, racingUser] = users.map((user) => user.id);
    await Promise.all([freeUser, paidUser, stranger, racingUser].map(enableLegacySecReportFixture));
    const [firstSignal] = await db
        .insert(Signals_Table)
        .values({
            slug: 'integration-security-signal-primary',
            name: 'DB integration signal',
            summary: 'Integration test catalog entry',
            source: 'human',
            category: 'SEC',
            areas: ['backend'],
            languages: ['typescript'],
            problem: 'Test problem',
            consequences: 'Test consequence',
            detection: 'Test detection',
            recommendations: 'Test remediation',
            exceptions: 'Test exceptions',
            reporter: null,
        })
        .returning({ id: Signals_Table.id });
    if (!firstSignal) throw new Error('Could not create first signal');
    signalId = firstSignal.id;
    const [secondSignal] = await db
        .insert(Signals_Table)
        .values({
            slug: 'integration-security-signal-secondary',
            name: 'Second DB integration signal',
            summary: 'Independent sampling candidate',
            source: 'human',
            category: 'SEC',
            areas: ['backend'],
            languages: ['typescript'],
            problem: 'Second problem',
            consequences: 'Second consequence',
            detection: 'Second detection',
            recommendations: 'Second remediation',
            exceptions: 'Second exception',
            reporter: null,
        })
        .returning({ id: Signals_Table.id });
    if (!secondSignal) throw new Error('Could not create second signal');
    otherSignalId = secondSignal.id;
    const [set] = await db
        .insert(PrivateSignalSets_Table)
        .values({
            userId: paidUser,
            name: 'Integration private set',
        })
        .returning({ id: PrivateSignalSets_Table.id });
    privateSetId = set!.id;
    await db.insert(PrivateSignalSetMembers_Table).values({ setId: privateSetId, signalId });
    await db.insert(Subscriptions_Table).values({
        userId: paidUser,
        provider: 'integration',
        providerSubscriptionId: randomUUID(),
        status: 'active',
        currentPeriodEnd: new Date(Date.now() + 86_400_000),
    });
});

after(async () => {
    await closeDatabaseConnection();
});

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
    const [deliveries] = await db
        .select({ id: SignalDeliveries_Table.id })
        .from(SignalDeliveries_Table)
        .innerJoin(ReviewSessions_Table, eq(SignalDeliveries_Table.reviewSessionId, ReviewSessions_Table.id))
        .where(eq(ReviewSessions_Table.userId, freeUser));
    assert.equal(deliveries?.id, first.requestId);
    const checks = await db
        .select()
        .from(ReviewChecks_Table)
        .where(eq(ReviewChecks_Table.signalDeliveryId, first.requestId));
    assert.equal(checks.length, 1);
    const stats = await db.select().from(SignalStatistics_Table).where(eq(SignalStatistics_Table.signalId, signalId));
    assert.equal(stats.find((row) => row.parameter === 'delivery' && row.value === 'served')?.count, 1);
    const reviewStats = await db
        .select()
        .from(ReviewSessionStatistics_Table)
        .where(eq(ReviewSessionStatistics_Table.reviewSessionId, first.reviewSessionId!));
    assert.equal(reviewStats.find((row) => row.parameter === 'delivery' && row.value === 'issued')?.count, 1);
    assert.equal(reviewStats.find((row) => row.parameter === 'checkStatus' && row.value === 'served')?.count, 1);
    assert.equal(reviewStats.find((row) => row.parameter === 'uniqueSignals' && row.value === 'issued')?.count, 1);
    await assert.rejects(
        deliverSignals({ ...intent, idempotencyKey: randomUUID() }, freeUser, false),
        unavailable('REPORT_REQUIRED'),
    );
    await assert.rejects(
        deliverSignals({ ...intent, category: 'CRS' }, freeUser, false, 'new'),
        unavailable('IDEMPOTENCY_KEY_REUSED'),
    );
    await assert.rejects(
        completeReviewSession({ reviewSessionId: first.reviewSessionId! }, freeUser),
        unavailable('REPORT_REQUIRED'),
    );
    await assert.rejects(
        getReviewSession({ reviewSessionId: first.reviewSessionId! }, stranger),
        unavailable('REVIEW_NOT_FOUND'),
    );
    const sharePath = first.sharePath ?? replay.sharePath;
    assert.ok(sharePath?.startsWith('/reviews/share/'));
    assert.equal((await getReviewDetails(first.reviewSessionId!, freeUser)).review.hasShareLink, true);
    await getPublicReviewSummary(sharePath.split('/').at(-1)!);
    const report = await saveReport(
        {
            requestId: first.requestId,
            checks: [withheldCheck(signalId)],
            projectContext: context,
        },
        freeUser,
    );
    assert.equal(report.isReported, true);
    const counted = await getReviewSession({ reviewSessionId: first.reviewSessionId! }, freeUser);
    assert.equal(counted.review.withheld, 1);
    assert.equal(counted.review.pending, 0);
    assert.equal(counted.review.score, null);
    const finalized = await completeReviewSession({ reviewSessionId: first.reviewSessionId! }, freeUser);
    assert.equal(finalized.review.status, 'completed');
    await assert.rejects(
        saveReport(
            {
                requestId: first.requestId,
                checks: [withheldCheck(signalId)],
                projectContext: context,
            },
            freeUser,
        ),
        unavailable('REVIEW_CLOSED'),
    );
    const session = first.reviewSessionId!;
    const initialToken = sharePath.split('/').at(-1)!;
    const disabled = await updateReviewSharing(session, freeUser, 'disable');
    assert.deepEqual(disabled, { sharing: false, sharePath: null });
    await assert.rejects(getPublicReviewSummary(initialToken), unavailable('REVIEW_NOT_FOUND'));
    const disabledDetails = (await getReviewDetails(session, freeUser)).review;
    assert.equal(disabledDetails.visibility, 'unlisted', 'historical Free visibility remains unlisted');
    assert.equal(disabledDetails.hasShareLink, false, 'visibility alone does not mean an active link');

    const enabled = await updateReviewSharing(session, freeUser, 'enable');
    assert.equal(enabled.sharing, true);
    assert.ok(enabled.sharePath);
    const enabledToken = enabled.sharePath.split('/').at(-1)!;
    assert.equal((await getReviewDetails(session, freeUser)).review.hasShareLink, true);
    await getPublicReviewSummary(enabledToken);
    const rotated = await updateReviewSharing(session, freeUser, 'rotate');
    assert.ok(rotated.sharePath);
    const rotatedToken = rotated.sharePath.split('/').at(-1)!;
    assert.notEqual(rotatedToken, enabledToken);
    await assert.rejects(getPublicReviewSummary(enabledToken), unavailable('REVIEW_NOT_FOUND'));
    await getPublicReviewSummary(rotatedToken);
    await updateReviewSharing(session, freeUser, 'disable');
    const reopened = (await getReviewDetails(session, freeUser)).review;
    assert.equal(reopened.visibility, 'unlisted');
    assert.equal(reopened.hasShareLink, false);
    await assert.rejects(getPublicReviewSummary(rotatedToken), unavailable('REVIEW_NOT_FOUND'));
    await assert.rejects(updateReviewSharing(session, stranger, 'enable'), unavailable('REVIEW_NOT_FOUND'));
    assert.equal((await getReviewDetails(session, freeUser)).review.hasShareLink, false);
});

test('private-created owner link follows enable → rotate → disable → reopen with foreign-owner isolation', async () => {
    const [owner, otherOwner] = await db
        .insert(Users_Table)
        .values([0, 1].map(() => ({ authIssuer: 'review-share-private-regression', authSubject: randomUUID() })))
        .returning({ id: Users_Table.id });
    assert.ok(owner && otherOwner);
    const [review] = await db
        .insert(ReviewSessions_Table)
        .values({ userId: owner.id, createdTier: 'premium', visibility: 'private' })
        .returning({ id: ReviewSessions_Table.id });
    assert.ok(review);
    assert.equal((await getReviewDetails(review.id, owner.id)).review.hasShareLink, false);
    assert.equal((await getReviewDetails(review.id, owner.id)).review.visibility, 'private');

    const enabled = await updateReviewSharing(review.id, owner.id, 'enable');
    assert.ok(enabled.sharePath);
    const firstToken = enabled.sharePath.split('/').at(-1)!;
    await getPublicReviewSummary(firstToken);
    assert.equal((await getReviewDetails(review.id, owner.id)).review.hasShareLink, true);
    const rotated = await updateReviewSharing(review.id, owner.id, 'rotate');
    assert.ok(rotated.sharePath);
    const secondToken = rotated.sharePath.split('/').at(-1)!;
    assert.notEqual(firstToken, secondToken);
    await assert.rejects(getPublicReviewSummary(firstToken), unavailable('REVIEW_NOT_FOUND'));
    await getPublicReviewSummary(secondToken);

    await assert.rejects(updateReviewSharing(review.id, otherOwner.id, 'disable'), unavailable('REVIEW_NOT_FOUND'));
    assert.equal((await getReviewDetails(review.id, owner.id)).review.hasShareLink, true);
    await updateReviewSharing(review.id, owner.id, 'disable');
    const reopened = (await getReviewDetails(review.id, owner.id)).review;
    assert.equal(reopened.visibility, 'private');
    assert.equal(reopened.hasShareLink, false);
    await assert.rejects(getPublicReviewSummary(secondToken), unavailable('REVIEW_NOT_FOUND'));
    await assert.rejects(getReviewDetails(review.id, otherOwner.id), unavailable('REVIEW_NOT_FOUND'));
});

test('two different concurrent Free keys yield one delivery, one REPORT_REQUIRED and stable replay', async () => {
    const firstKey = randomUUID();
    const secondKey = randomUUID();
    const intent = { category: 'SEC' as const, size: 1 };
    const [beforeStat] = await db
        .select({ count: SignalStatistics_Table.count })
        .from(SignalStatistics_Table)
        .where(
            and(
                eq(SignalStatistics_Table.signalId, signalId),
                eq(SignalStatistics_Table.parameter, 'delivery'),
                eq(SignalStatistics_Table.value, 'served'),
            ),
        );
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
    assert.equal(blocked.details?.pendingRequestId, winner.requestId);
    const replay = await deliverSignals({ ...intent, idempotencyKey: winnerKey }, racingUser, false);
    assert.equal(replay.requestId, winner.requestId, 'same-key replay must bypass the Free pending gate');
    const delivered = await db
        .select({ id: SignalDeliveries_Table.id })
        .from(SignalDeliveries_Table)
        .innerJoin(ReviewSessions_Table, eq(SignalDeliveries_Table.reviewSessionId, ReviewSessions_Table.id))
        .where(eq(ReviewSessions_Table.userId, racingUser));
    assert.deepEqual(
        delivered.map((row) => row.id),
        [winner.requestId],
    );
    const [afterStat] = await db
        .select({ count: SignalStatistics_Table.count })
        .from(SignalStatistics_Table)
        .where(
            and(
                eq(SignalStatistics_Table.signalId, signalId),
                eq(SignalStatistics_Table.parameter, 'delivery'),
                eq(SignalStatistics_Table.value, 'served'),
            ),
        );
    assert.equal(
        (afterStat?.count ?? 0) - (beforeStat?.count ?? 0),
        1,
        'failed issuance and replay must not double-count served signals',
    );
});

test('active Premium owner can select a private set through Free get_signals; Free report obligation survives', async () => {
    const first = await deliverSignals(
        {
            idempotencyKey: randomUUID(),
            setId: privateSetId,
            size: 1,
        },
        paidUser,
        false,
    );
    assert.equal(first.isPremium, false);
    assert.deepEqual(
        first.signals.map((signal) => signal.id),
        [signalId],
    );
    await assert.rejects(
        deliverSignals(
            {
                idempotencyKey: randomUUID(),
                setId: privateSetId,
                size: 1,
            },
            paidUser,
            false,
        ),
        unavailable('REPORT_REQUIRED'),
    );
    const report = await saveReport(
        {
            requestId: first.requestId,
            checks: [withheldCheck(signalId)],
            projectContext: context,
        },
        paidUser,
    );
    assert.equal(report.isReported, true);
});

test('profiles enforce owner isolation, revision CAS and XOR filters in real SQL; edited profile invalidates cursors', async () => {
    const saved = await saveReviewProfile(
        {
            name: 'Integration Review Profile',
            description: null,
            config: { category: 'SEC', projectContext: { languages: ['python', 'typescript'] }, defaultSize: 1 },
        },
        paidUser,
    );
    const profileId = saved.profile.id;
    assert.equal(saved.profile.revision, 1);
    assert.equal((await getReviewProfiles({ profileId }, paidUser)).profiles.length, 1);
    await assert.rejects(getReviewProfiles({ profileId }, stranger), unavailable('REVIEW_PROFILE_NOT_FOUND'));
    await assert.rejects(getPrivateSets({ setId: privateSetId }, stranger), unavailable('SIGNAL_SET_NOT_FOUND'));
    await assert.rejects(
        savePrivateSet(
            {
                setId: privateSetId,
                expectedRevision: 1,
                name: 'Unauthorized update',
                signalIds: [signalId],
            },
            stranger,
        ),
        unavailable('SIGNAL_SET_NOT_FOUND'),
    );
    const first = GetReviewSignals_Output_Schema.parse(
        await deliverSignals(
            {
                idempotencyKey: randomUUID(),
                reviewProfileId: profileId,
                projectContext: { languages: ['python'] },
                size: 1,
            },
            paidUser,
            true,
            'new',
        ),
    );
    assert.deepEqual(first.effectiveFilters?.projectContext?.languages, ['typescript']);
    assert.ok(first.pagination.nextCursor, 'two matching signals must produce a continuation token');
    const updated = await saveReviewProfile(
        {
            profileId,
            expectedRevision: saved.profile.revision,
            name: 'Integration Review Profile',
            description: null,
            config: { category: 'SEC', projectContext: { languages: ['python', 'typescript'] }, defaultSize: 1 },
        },
        paidUser,
    );
    assert.equal(updated.profile.revision, 2);
    await assert.rejects(
        saveReviewProfile(
            {
                profileId,
                expectedRevision: 1,
                name: 'Stale update',
                description: null,
                config: { category: 'SEC' },
            },
            paidUser,
        ),
        unavailable('STALE_PROFILE_REVISION'),
    );
    await assert.rejects(
        deliverSignals(
            {
                idempotencyKey: randomUUID(),
                reviewProfileId: profileId,
                projectContext: { languages: ['python'] },
                cursor: first.pagination.nextCursor!,
                size: 1,
            },
            paidUser,
            true,
            first.reviewSessionId!,
        ),
        unavailable('INVALID_CURSOR'),
    );
    const checked = await db
        .select({ revision: ReviewProfiles_Table.revision })
        .from(ReviewProfiles_Table)
        .where(eq(ReviewProfiles_Table.id, profileId));
    assert.equal(checked[0]?.revision, 2);
});

test('sampled Premium deliveries persist without repetition and exhaust a logical review', async () => {
    const review = await deliverSignals(
        {
            idempotencyKey: randomUUID(),
            category: 'SEC',
            size: 1,
        },
        paidUser,
        true,
        'new',
        { mode: 'random', seed: 'integration-first' },
    );
    assert.equal(review.sampling?.candidateCount, 2);
    assert.equal(review.signals.length, 1);
    assert.ok(review.reviewSessionId);
    const next = await deliverSignals(
        {
            idempotencyKey: randomUUID(),
            category: 'SEC',
            size: 1,
        },
        paidUser,
        true,
        review.reviewSessionId!,
        { mode: 'random', seed: 'integration-next' },
    );
    assert.equal(next.signals.length, 1);
    assert.notEqual(review.signals[0]?.id, next.signals[0]?.id);
    assert.equal(next.sampling?.excludedCount, 1);
    await assert.rejects(
        deliverSignals(
            {
                idempotencyKey: randomUUID(),
                category: 'SEC',
                size: 1,
            },
            paidUser,
            true,
            review.reviewSessionId!,
            { mode: 'random', seed: 'integration-empty' },
        ),
        unavailable('SAMPLING_EXHAUSTED'),
    );
    const deliveries = await db
        .select()
        .from(SignalDeliveries_Table)
        .where(eq(SignalDeliveries_Table.reviewSessionId, review.reviewSessionId!));
    assert.equal(deliveries.length, 2, 'exhausted requests must not persist a delivery');
    const checks = await db
        .select()
        .from(ReviewChecks_Table)
        .where(eq(ReviewChecks_Table.signalDeliveryId, deliveries[0]!.id));
    assert.equal(checks.length, 1);
});

test('concurrent Free reporting and review completion never deadlock or finalize unreported checks', async () => {
    const issued = GetReviewSignals_Output_Schema.parse(
        await deliverSignals({ idempotencyKey: randomUUID(), category: 'SEC', size: 1 }, freeUser, false, 'new'),
    );
    const reviewSessionId = issued.reviewSessionId!;
    const [reportResult, completionResult] = await Promise.allSettled([
        saveReport(
            {
                requestId: issued.requestId,
                checks: [withheldCheck(issued.signals[0]!.id)],
                projectContext: context,
            },
            freeUser,
        ),
        completeReviewSession({ reviewSessionId }, freeUser),
    ]);
    assert.equal(reportResult.status, 'fulfilled', 'a racing completion must not block a valid report');
    if (reportResult.status !== 'fulfilled') throw reportResult.reason;
    assert.equal(reportResult.value.isReported, true);
    if (completionResult.status === 'rejected') {
        assert.ok(completionResult.reason instanceof McpHttpError);
        assert.equal(completionResult.reason.code, 'REPORT_REQUIRED');
    } else {
        assert.equal(completionResult.value.review.status, 'completed');
    }
    const finalReview = await completeReviewSession({ reviewSessionId }, freeUser);
    assert.equal(finalReview.review.status, 'completed');
    assert.equal(finalReview.review.pending, 0);
    assert.equal(finalReview.review.issuedChecks, 1);
});

test('canonical source proposals deduplicate concurrent and trusted matching URLs', async () => {
    const url = 'https://example.org/integration-canonical-source';
    const article = { type: 'article' as const, title: 'Canonical integration publication', url };
    const input = (source: typeof article | (typeof article)[]) =>
        AddSignal_Validation_Schema.parse({
            name: 'Reviewed bibliography proposal',
            summary: 'A submitted signal with an independent source',
            source: 'human',
            category: 'SEC',
            areas: ['backend'],
            languages: ['typescript'],
            frameworks: [],
            runtimes: [],
            ecosystems: [],
            tools: [],
            agentEnvironments: [],
            architectureStyles: [],
            description: null,
            problem: 'Duplicated bibliography sources waste audit effort',
            consequences: 'Unreliable source counts and attribution',
            detection: 'Inspect normalized source links',
            recommendations: 'Reuse canonical source identity',
            exceptions: 'Distinct sources need evidence of a different edition',
            supportingPublications: Array.isArray(source) ? source : [source],
            attributeToMyAccount: false,
        });
    const [first, second] = await Promise.all([
        proposeSignal(input(article), freeUser),
        proposeSignal(input(article), freeUser),
    ]);
    assert.notEqual(first.proposalId, second.proposalId);
    await proposeSignal(input(article), freeUser);
    const stored = await db.select().from(Sources_Table).where(eq(Sources_Table.url, url));
    assert.equal(stored.length, 1, 'concurrent requests must reuse canonical UUID');
    const links = await db
        .select()
        .from(SignalProposalSources_Table)
        .where(eq(SignalProposalSources_Table.sourceId, stored[0]!.id));
    assert.equal(links.length, 3);
    await assert.rejects(
        proposeSignal(input({ ...article, title: 'Unrelated article with same URL' }), freeUser),
        unavailable('PUBLICATION_CONFLICT'),
    );
    assert.equal((await db.select().from(Sources_Table).where(eq(Sources_Table.url, url))).length, 1);

    const trustedUrl = 'https://example.org/integration-trusted-article';
    const trustedArticle = { ...article, url: trustedUrl };
    const [trusted] = await db.insert(Sources_Table).values(trustedArticle).returning({ id: Sources_Table.id });
    assert.ok(trusted);
    const later = await proposeSignal(input(trustedArticle), freeUser);
    const trustedLinks = await db
        .select()
        .from(SignalProposalSources_Table)
        .where(eq(SignalProposalSources_Table.proposalId, later.proposalId));
    assert.equal(trustedLinks.length, 1);
    assert.equal(trustedLinks[0]!.sourceId, trusted.id);
    assert.equal((await db.select().from(Sources_Table).where(eq(Sources_Table.url, trustedUrl))).length, 1);

    // Two simultaneous proposals with reversed, already-existing Source lists
    // used to acquire per-Source advisory locks in opposite orders (AB/BA).
    const sourceA = { ...article, title: 'First lock identity', url: 'https://example.org/source-lock-a' };
    const sourceB = { ...article, title: 'Second lock identity', url: 'https://example.org/source-lock-b' };
    const existingSources = await db
        .insert(Sources_Table)
        .values([sourceA, sourceB])
        .returning({ id: Sources_Table.id });
    assert.equal(existingSources.length, 2);
    const [orderAB, orderBA] = await Promise.all([
        proposeSignal(input([sourceA, sourceB]), freeUser),
        proposeSignal(input([sourceB, sourceA]), freeUser),
    ]);
    for (const proposalId of [orderAB.proposalId, orderBA.proposalId]) {
        const linked = await db
            .select()
            .from(SignalProposalSources_Table)
            .where(eq(SignalProposalSources_Table.proposalId, proposalId));
        assert.equal(linked.length, 2, 'both canonical Sources must link without deadlock');
    }

    const root = 'https://source-canonical.example.org';
    const rootId = await db
        .insert(Sources_Table)
        .values({ ...article, url: root + '/' })
        .returning({ id: Sources_Table.id });
    const normalized = await proposeSignal(input({ ...article, url: root }), freeUser);
    const normalizedLinks = await db
        .select()
        .from(SignalProposalSources_Table)
        .where(eq(SignalProposalSources_Table.proposalId, normalized.proposalId));
    assert.equal(normalizedLinks[0]?.sourceId, rootId[0]?.id);
    assert.equal(
        (
            await db
                .select()
                .from(Sources_Table)
                .where(eq(Sources_Table.url, root + '/'))
        ).length,
        1,
    );
});

test('source lookup waits for the global scoring lock before locking Source rows', async () => {
    const uniqueUrl = 'https://example.org/source-row-lock-' + randomUUID();
    const payload = { type: 'article' as const, title: 'Global lock before Source row', url: uniqueUrl };
    const [source] = await db.insert(Sources_Table).values(payload).returning({ id: Sources_Table.id });
    const locker = await postgres.pool.connect();
    let pending: Promise<unknown> | undefined;
    let publishPid: (pid: number) => void = () => undefined;
    const pidReady = new Promise<number>((resolve) => {
        publishPid = resolve;
    });
    try {
        await locker.query('BEGIN');
        await locker.query('SELECT pg_advisory_xact_lock($1, $2)', [
            SIGNAL_SCORING_LOCK_NAMESPACE,
            SIGNAL_SCORING_LOCK_KEY,
        ]);
        pending = db.transaction(async (tx) => {
            const result = await tx.execute(sql`SELECT pg_backend_pid()::integer AS pid`);
            publishPid(Number(result.rows[0]?.pid));
            assert.equal(await findOrCreateSource(tx, payload), source.id);
        });
        const pid = await pidReady;
        let waiting = false;
        for (let attempt = 0; attempt < 120; attempt++) {
            const state = await locker.query('SELECT wait_event_type, wait_event FROM pg_stat_activity WHERE pid=$1', [
                pid,
            ]);
            if (state.rows[0]?.wait_event_type === 'Lock' && state.rows[0]?.wait_event === 'advisory') {
                waiting = true;
                break;
            }
            await new Promise((resolve) => setTimeout(resolve, 25));
        }
        assert.equal(waiting, true, 'citation lookup must wait on scoring lock before reading/locking its source');
        const locked = await locker.query('SELECT id FROM sources WHERE id=$1 FOR UPDATE NOWAIT', [source.id]);
        assert.equal(locked.rows.length, 1, 'the blocked lookup must not already hold a Source row lock');
    } finally {
        await locker.query('ROLLBACK').catch(() => undefined);
        if (pending) await pending;
        locker.release();
        await db.delete(Sources_Table).where(eq(Sources_Table.id, source.id));
    }
});

test('multi-delivery review aggregates match canonical checks, rebuild and shared/finalized metrics', async () => {
    const first = await deliverSignals(
        { idempotencyKey: randomUUID(), category: 'SEC', size: 1 },
        paidUser,
        true,
        'new',
    );
    const reviewSessionId = first.reviewSessionId!;
    assert.ok(first.pagination.nextCursor, 'need both distinct issued signal IDs');
    const next = await deliverSignals(
        { idempotencyKey: randomUUID(), category: 'SEC', size: 1, cursor: first.pagination.nextCursor! },
        paidUser,
        true,
        reviewSessionId,
    );
    assert.notEqual(first.signals[0]!.id, next.signals[0]!.id);
    const repeats = [];
    for (let n = 0; n < 3; n++) {
        repeats.push(
            await deliverSignals(
                { idempotencyKey: randomUUID(), category: 'SEC', size: 1 },
                paidUser,
                true,
                reviewSessionId,
            ),
        );
    }
    const deliveries = [first, next, ...repeats];
    const pending = await getReviewSession({ reviewSessionId }, paidUser);
    assert.equal(pending.review.issuedDeliveries, 5);
    assert.equal(pending.review.issuedChecks, 5);
    assert.equal(pending.review.uniqueSignals, 2, 'repeat signal IDs across deliveries count once');
    assert.equal(pending.review.pending, 5);
    const checked = (id: string, finding: 'not-found' | 'suspected' | 'not-applicable') => ({
        signalId: id,
        checkStatus: 'checked' as const,
        finding,
        userVerdict: finding === 'suspected' ? ('fix-now' as const) : ('withheld' as const),
        agentSuggestedVerdict: finding === 'suspected' ? ('fix-now' as const) : undefined,
        fixStatus: finding === 'suspected' ? ('fixed' as const) : ('withheld' as const),
        signalFeedback: 'not-evaluated' as const,
    });
    const cases = [
        checked(first.signals[0]!.id, 'not-found'),
        checked(next.signals[0]!.id, 'suspected'),
        {
            ...withheldCheck(repeats[0]!.signals[0]!.id),
            checkStatus: 'skipped' as const,
            finding: 'skipped' as const,
            userVerdict: 'skipped' as const,
            fixStatus: 'skipped' as const,
            signalFeedback: 'not-evaluated' as const,
        },
        withheldCheck(repeats[1]!.signals[0]!.id),
        checked(repeats[2]!.signals[0]!.id, 'not-applicable'),
    ];
    // Repeated identical reports are idempotent; attempted changes are rejected.
    const initial = { requestId: first.requestId, checks: [cases[0]!], projectContext: context };
    await saveReport(initial, paidUser);
    await assert.rejects(
        saveReport({ ...initial, checks: [withheldCheck(first.signals[0]!.id)] }, paidUser),
        unavailable('REPORT_CONFLICT'),
    );
    const firstRetry = await saveReport(initial, paidUser);
    assert.equal(firstRetry.isReported, true);
    const [a, b] = await Promise.all([
        saveReport({ requestId: next.requestId, checks: [cases[1]!], projectContext: context }, paidUser),
        saveReport({ requestId: next.requestId, checks: [cases[1]!], projectContext: context }, paidUser),
    ]);
    assert.equal(a.isReported, true);
    assert.equal(b.isReported, true);
    for (let n = 0; n < repeats.length; n++) {
        await saveReport(
            {
                requestId: repeats[n]!.requestId,
                checks: [cases[n + 2]!],
                projectContext: context,
            },
            paidUser,
        );
    }
    const raw = await db
        .select({
            signalId: ReviewChecks_Table.signalId,
            checkStatus: ReviewChecks_Table.checkStatus,
            finding: ReviewChecks_Table.finding,
            userVerdict: ReviewChecks_Table.userVerdict,
        })
        .from(ReviewChecks_Table)
        .innerJoin(SignalDeliveries_Table, eq(ReviewChecks_Table.signalDeliveryId, SignalDeliveries_Table.id))
        .where(eq(SignalDeliveries_Table.reviewSessionId, reviewSessionId));
    const expected = calculateReviewMetrics(raw, deliveries.length);
    assert.deepEqual(
        {
            checked: expected.checked,
            skipped: expected.skipped,
            withheld: expected.withheld,
            notFound: expected.notFound,
            suspected: expected.suspected,
            notApplicable: expected.notApplicable,
            score: expected.score,
            coverage: expected.coverage,
            disclosureCompletion: expected.disclosureCompletion,
            uniqueSignals: expected.uniqueSignals,
            issuedDeliveries: expected.issuedDeliveries,
        },
        {
            checked: 3,
            skipped: 1,
            withheld: 1,
            notFound: 1,
            suspected: 1,
            notApplicable: 1,
            score: 50,
            coverage: 3 / 5,
            disclosureCompletion: 1,
            uniqueSignals: 2,
            issuedDeliveries: 5,
        },
    );
    const owner = (await getReviewSession({ reviewSessionId }, paidUser)).review;
    for (const key of Object.keys(expected) as (keyof typeof expected)[]) {
        assert.equal(owner[key], expected[key], `aggregate mismatch for ${key}`);
    }
    const rawBuckets = async () =>
        (
            await db
                .select()
                .from(ReviewSessionStatistics_Table)
                .where(eq(ReviewSessionStatistics_Table.reviewSessionId, reviewSessionId))
        )
            .filter((row) => row.count > 0)
            .map(({ parameter, value, count }) => ({ parameter, value, count }))
            .sort((x, y) => (x.parameter + x.value).localeCompare(y.parameter + y.value));
    const before = await rawBuckets();
    await db.transaction(async (tx) => {
        await tx.select().from(ReviewSessions_Table).where(eq(ReviewSessions_Table.id, reviewSessionId)).for('update');
        await rebuildReviewSessionStatistics(tx, reviewSessionId);
    });
    assert.deepEqual(await rawBuckets(), before, 'canonical rebuild must exactly match incremental counts');
    const shared = await updateReviewSharing(reviewSessionId, paidUser, 'enable');
    assert.ok(shared.sharePath);
    const token = shared.sharePath.split('/').at(-1)!;
    assert.equal((await getPublicReviewSummary(token)).score, expected.score);
    const finalized = await completeReviewSession({ reviewSessionId }, paidUser);
    assert.equal(finalized.review.status, 'completed');
    assert.equal(finalized.review.score, expected.score);
    assert.equal((await getPublicReviewSummary(token)).issuedChecks, expected.issuedChecks);
    await assert.rejects(
        saveReport(
            {
                requestId: next.requestId,
                checks: [cases[1]!],
                projectContext: context,
            },
            paidUser,
        ),
        unavailable('REVIEW_CLOSED'),
    );
});

test('historical signal-statistics SQL rebuild handles reported feedback and legacy NULL in isolated temp tables', async () => {
    // TEMP tables shadow production names on this one PostgreSQL connection;
    // the exact maintenance script runs without truncating any real statistics.
    const client = await postgres.pool.connect();
    try {
        await client.query(`CREATE TEMP TABLE review_checks (
            signal_id uuid NOT NULL, check_status text NOT NULL,
            finding text, user_verdict text, fix_status text,
            signal_feedback text
        )`);
        await client.query(`CREATE TEMP TABLE signal_statistics (
            signal_id uuid, parameter text, value text, count bigint
        )`);
        const id = '00000000-0000-4000-8000-000000000001';
        await client.query(
            `
            INSERT INTO review_checks
                (signal_id, check_status, finding, user_verdict, fix_status, signal_feedback)
            VALUES
                ($1, 'served', NULL, NULL, NULL, NULL),
                ($1, 'withheld', 'withheld', 'withheld', 'withheld', 'withheld'),
                ($1, 'checked', 'not-found', 'skipped', 'skipped', NULL)
        `,
            [id],
        );
        const script = readFileSync(
            new URL('../../../../shared/db/scripts/rebuildSignalStatistics.sql', import.meta.url),
            'utf8',
        );
        await client.query(script);
        const result = await client.query<{ parameter: string; value: string; count: string }>(
            'SELECT parameter, value, count FROM signal_statistics ORDER BY parameter, value',
        );
        const get = (parameter: string, value: string) =>
            result.rows.find((row) => row.parameter === parameter && row.value === value)?.count;
        assert.equal(get('delivery', 'served'), '3');
        assert.equal(get('checkStatus', 'checked'), '1');
        assert.equal(get('checkStatus', 'withheld'), '1');
        assert.equal(get('signalFeedback', 'withheld'), '1');
        assert.equal(
            result.rows.filter((row) => row.parameter === 'signalFeedback').length,
            1,
            'legacy NULL feedback must not become ok or not-evaluated',
        );
    } finally {
        await client.query('ROLLBACK');
        await client.query('DROP TABLE IF EXISTS signal_statistics; DROP TABLE IF EXISTS review_checks');
        client.release();
    }
});

test('partial reports persist distinct checks and reject conflicting facets or answers', async () => {
    const delivered = await deliverSignals({ idempotencyKey: randomUUID(), category: 'SEC', size: 2 }, paidUser, true);
    assert.equal(delivered.signals.length, 2);
    const first = withheldCheck(delivered.signals[0]!.id);
    const second = { ...withheldCheck(delivered.signals[1]!.id), signalFeedback: 'not-evaluated' as const };
    const firstCall = {
        requestId: delivered.requestId,
        projectContext: context,
        checks: [first],
    };
    const partial = await saveReport(firstCall, paidUser);
    assert.equal(partial.isReported, false);
    assert.equal(partial.reportedChecks, 1);
    assert.equal(partial.remainingChecks, 1);
    assert.deepEqual(partial.missingProjectContext, []);

    const buckets = () =>
        db
            .select()
            .from(SignalStatistics_Table)
            .where(
                inArray(
                    SignalStatistics_Table.signalId,
                    delivered.signals.map((signal) => signal.id),
                ),
            );
    const beforeRetry = await buckets();
    const identical = await saveReport(firstCall, paidUser);
    assert.deepEqual(identical, partial);
    assert.deepEqual(await buckets(), beforeRetry, 'identical retry must not increment public statistics');

    await assert.rejects(
        saveReport(
            {
                ...firstCall,
                checks: [{ ...first, signalFeedback: 'not-evaluated' }],
            },
            paidUser,
        ),
        unavailable('REPORT_CONFLICT'),
    );
    await assert.rejects(
        saveReport({ ...firstCall, company: 'Some Company', checks: [] } as never, paidUser),
        (error: unknown) => error instanceof Error && error.name === 'ZodError',
        'legacy company field must fail strict input validation',
    );
    await assert.rejects(
        saveReport(
            {
                ...firstCall,
                projectContext: { ...context, languages: ['typescript'] },
                checks: [],
            },
            paidUser,
        ),
        unavailable('REPORT_CONFLICT'),
    );
    await assert.rejects(
        saveReport(
            {
                ...firstCall,
                checks: [
                    {
                        ...first,
                        checkStatus: 'skipped',
                        finding: 'skipped',
                        userVerdict: 'skipped',
                        fixStatus: 'skipped',
                    },
                ],
            },
            paidUser,
        ),
        unavailable('REPORT_CONFLICT'),
    );

    const complete = await saveReport({ ...firstCall, checks: [second] }, paidUser);
    assert.equal(complete.isReported, true);
    assert.equal(complete.remainingChecks, 0);
    const finalBuckets = await buckets();
    assert.equal((await saveReport({ ...firstCall, checks: [second] }, paidUser)).isReported, true);
    assert.deepEqual(await buckets(), finalBuckets, 'later duplicate must not increment statistics');
    const reported = await db
        .select()
        .from(ReviewChecks_Table)
        .where(eq(ReviewChecks_Table.signalDeliveryId, delivered.requestId));
    assert.equal(reported.find((row) => row.signalId === first.signalId)?.signalFeedback, 'withheld');
    assert.equal(reported.find((row) => row.signalId === second.signalId)?.signalFeedback, 'not-evaluated');
});

test('legacy signal feedback NULL remains immutable on a completed context-only report', async () => {
    const delivered = await deliverSignals({ idempotencyKey: randomUUID(), category: 'SEC', size: 1 }, paidUser, true);
    const id = delivered.signals[0]!.id;
    // Simulate a previously reported row written before feedback was mandatory.
    await db
        .update(ReviewChecks_Table)
        .set({
            checkStatus: 'skipped',
            finding: 'skipped',
            userVerdict: 'skipped',
            fixStatus: 'skipped',
            signalFeedback: null,
            reportedAt: new Date(),
        })
        .where(and(eq(ReviewChecks_Table.signalDeliveryId, delivered.requestId), eq(ReviewChecks_Table.signalId, id)));
    const base = { requestId: delivered.requestId, projectContext: context };
    const contextOnly = await saveReport({ ...base, checks: [] }, paidUser);
    assert.equal(contextOnly.isReported, true);
    await assert.rejects(
        saveReport(
            {
                ...base,
                checks: [
                    {
                        signalId: id,
                        checkStatus: 'skipped',
                        finding: 'skipped',
                        userVerdict: 'skipped',
                        fixStatus: 'skipped',
                        signalFeedback: 'not-evaluated',
                    },
                ],
            },
            paidUser,
        ),
        unavailable('REPORT_CONFLICT'),
    );
    const [historical] = await db
        .select({ feedback: ReviewChecks_Table.signalFeedback })
        .from(ReviewChecks_Table)
        .where(and(eq(ReviewChecks_Table.signalDeliveryId, delivered.requestId), eq(ReviewChecks_Table.signalId, id)));
    assert.equal(historical?.feedback, null, 'do not invent positive feedback on legacy data');
});

test('existing CI tokens and new High Ground token issuance survive historical subscription expiry', async () => {
    const issued = GetReviewSignals_Output_Schema.parse(
        await deliverSignals(
            {
                idempotencyKey: randomUUID(),
                category: 'SEC',
                size: 1,
            },
            paidUser,
            true,
            'new',
        ),
    );
    const ci = await issueReviewCiToken({ reviewSessionId: issued.reviewSessionId! }, paidUser);
    const result = await getAuthenticatedCiResults(ci.token, issued.reviewSessionId!);
    assert.equal(result.state, 'incomplete');
    const ciApp = express().use(reviewCiResultsRouter);
    const fetchResults = (token: string, id = issued.reviewSessionId!) =>
        supertest(ciApp).get(`/api/reviews/${id}/results`).set('Authorization', `Bearer ${token}`);
    const authorized = await fetchResults(ci.token);
    assert.equal(authorized.status, 200, JSON.stringify(authorized.body));
    assert.equal(authorized.body.state, 'incomplete');
    assert.equal(authorized.headers['cache-control'], 'private, no-store, max-age=0');
    const missing = await supertest(ciApp).get(`/api/reviews/${issued.reviewSessionId!}/results`);
    assert.equal(missing.status, 401);
    assert.equal(missing.body.code, 'UNAUTHORIZED');
    assert.equal(JSON.stringify(missing.body).includes('Premium'), false);
    const revoked = await issueReviewCiToken({ reviewSessionId: issued.reviewSessionId! }, paidUser);
    await revokeReviewCiToken({ tokenId: revoked.tokenId }, paidUser);
    await assert.rejects(
        getAuthenticatedCiResults(revoked.token, issued.reviewSessionId!),
        unavailable('UNAUTHORIZED'),
    );
    const revokedRoute = await fetchResults(revoked.token);
    assert.equal(revokedRoute.status, 401);
    assert.equal(revokedRoute.body.code, 'UNAUTHORIZED');
    assert.equal(JSON.stringify(revokedRoute.body).includes('Premium'), false);
    const expired = await issueReviewCiToken({ reviewSessionId: issued.reviewSessionId! }, paidUser);
    await db
        .update(ReviewCiTokens_Table)
        .set({ expiresAt: new Date(Date.now() - 1000) })
        .where(eq(ReviewCiTokens_Table.id, expired.tokenId));
    await assert.rejects(
        getAuthenticatedCiResults(expired.token, issued.reviewSessionId!),
        unavailable('UNAUTHORIZED'),
    );
    const expiredRoute = await fetchResults(expired.token);
    assert.equal(expiredRoute.status, 401);
    assert.equal(expiredRoute.body.code, 'UNAUTHORIZED');
    assert.equal(JSON.stringify(expiredRoute.body).includes('Premium'), false);
    await assert.rejects(getAuthenticatedCiResults(ci.token, randomUUID()), unavailable('UNAUTHORIZED'));
    const foreignRoute = await fetchResults(ci.token, randomUUID());
    assert.equal(foreignRoute.status, 401);
    assert.equal(foreignRoute.body.code, 'UNAUTHORIZED');
    assert.equal(JSON.stringify(foreignRoute.body).includes('Premium'), false);
    await assert.rejects(revokeReviewCiToken({ tokenId: ci.tokenId }, stranger), unavailable('TOKEN_NOT_FOUND'));
    await db
        .update(Subscriptions_Table)
        .set({ currentPeriodEnd: new Date(Date.now() - 60_000) })
        .where(eq(Subscriptions_Table.userId, paidUser));
    assert.equal((await getAuthenticatedCiResults(ci.token, issued.reviewSessionId!)).state, 'incomplete');
    const afterBillingRoute = await fetchResults(ci.token);
    assert.equal(afterBillingRoute.status, 200, JSON.stringify(afterBillingRoute.body));
    assert.equal(afterBillingRoute.body.state, 'incomplete');
    const afterBillingExpiry = await issueReviewCiToken({ reviewSessionId: issued.reviewSessionId! }, paidUser);
    assert.equal(
        (await getAuthenticatedCiResults(afterBillingExpiry.token, issued.reviewSessionId!)).state,
        'incomplete',
    );
    await assert.rejects(
        deliverSignals({ idempotencyKey: randomUUID(), setId: privateSetId }, paidUser, false),
        unavailable('PREMIUM_REQUIRED'),
    );
    await assert.rejects(
        getReviewSession({ reviewSessionId: issued.reviewSessionId! }, stranger),
        unavailable('REVIEW_NOT_FOUND'),
    );
});

test('persisted signal and set scores update on first report and survive historical rebuild', async () => {
    const [account] = await db
        .insert(Users_Table)
        .values({ authIssuer: 'iron-bro-db-integration', authSubject: randomUUID() })
        .returning({ id: Users_Table.id });
    assert.ok(account);
    await enableLegacySecReportFixture(account.id);
    await db.insert(Subscriptions_Table).values({
        userId: account.id,
        provider: 'integration',
        providerSubscriptionId: randomUUID(),
        status: 'active',
        currentPeriodEnd: new Date(Date.now() + 86_400_000),
    });

    const scoreSignal = (suffix: string) => ({
        slug: `scoring-integration-${suffix}-${randomUUID()}`,
        name: 'Independent scoring test',
        summary: 'Scoring test',
        source: 'human' as const,
        category: 'SEC' as const,
        areas: ['backend' as const],
        problem: 'Test problem',
        consequences: 'Test consequence',
        detection: 'Test detection',
        recommendations: 'Test remediation',
        exceptions: 'Test exceptions',
        reporter: null,
    });
    const [first, second] = await db
        .insert(Signals_Table)
        .values([scoreSignal('a'), scoreSignal('b')])
        .returning({
            id: Signals_Table.id,
        });
    assert.ok(first && second);
    const [set] = await db
        .insert(SignalSets_Table)
        .values({ slug: `scoring-test-${randomUUID()}`, name: 'Scoring test set', type: 'dynamic' })
        .returning({ id: SignalSets_Table.id });
    assert.ok(set);
    await db.insert(SignalSetMembers_Table).values([
        { setId: set.id, signalId: first.id },
        { setId: set.id, signalId: second.id },
    ]);

    const delivery = await deliverSignals({ setId: set.id, idempotencyKey: randomUUID(), size: 2 }, account.id, true);
    assert.deepEqual(new Set(delivery.signals.map((signal) => signal.id)), new Set([first.id, second.id]));
    const report = {
        requestId: delivery.requestId,
        projectContext: context,
        checks: [
            {
                signalId: first.id,
                checkStatus: 'checked' as const,
                finding: 'suspected' as const,
                userVerdict: 'fix-now' as const,
                agentSuggestedVerdict: 'put-in-backlog' as const,
                fixStatus: 'fixed' as const,
                signalFeedback: 'ok' as const,
            },
            withheldCheck(second.id),
        ],
    };
    await saveReport(report, account.id);
    // The first response is +5, not +7; a withheld response remains unscored.
    const getScores = async () => ({
        signals: await db
            .select({
                id: Signals_Table.id,
                weight: Signals_Table.weight,
                rating: Signals_Table.rating,
                score: Signals_Table.performanceScore,
                consensus: Signals_Table.consensusScore,
            })
            .from(Signals_Table)
            .where(eq(Signals_Table.id, first.id)),
        sets: await db
            .select({
                weight: SignalSets_Table.weight,
                rating: SignalSets_Table.rating,
                score: SignalSets_Table.performanceScore,
                consensus: SignalSets_Table.consensusScore,
            })
            .from(SignalSets_Table)
            .where(eq(SignalSets_Table.id, set.id)),
    });
    const [masked] = await db
        .select({ proposal: ReviewChecks_Table.agentSuggestedVerdict })
        .from(ReviewChecks_Table)
        .where(
            and(
                eq(ReviewChecks_Table.signalDeliveryId, delivery.requestId),
                eq(ReviewChecks_Table.signalId, second.id),
            ),
        );
    assert.equal(masked?.proposal, null, 'owner withholding must erase even an offered agent recommendation');
    const before = await getScores();
    assert.equal(before.signals[0]?.weight, 5);
    assert.equal(before.signals[0]?.rating, 5 / 21);
    assert.equal(before.signals[0]?.score, (5 / 21) * Math.log10(2));
    assert.equal(before.sets[0]?.weight, 2.5);
    assert.equal(before.sets[0]?.rating, 5 / 42);
    assert.equal(before.sets[0]?.score, (5 / 42) * Math.log10(2));
    assert.equal(before.signals[0]?.consensus, (100 * 10) / 21);
    assert.equal(before.sets[0]?.consensus, before.signals[0]?.consensus);
    const unanswered = await db
        .select({ consensus: Signals_Table.consensusScore })
        .from(Signals_Table)
        .where(eq(Signals_Table.id, second.id));
    assert.equal(
        unanswered[0]?.consensus,
        null,
        'withheld and missing agent opinions must never count as disagreement',
    );

    await saveReport(report, account.id);
    await saveReport(
        {
            ...report,
            checks: [report.checks[0]!, withheldCheck(second.id)],
        },
        account.id,
    );
    assert.deepEqual(await getScores(), before, 'masked retries cannot alter scores or reveal the original proposal');
    await rebuildSignalScores(db);
    assert.deepEqual(await getScores(), before, 'rebuild must reproduce first-report metrics');

    // Exercise several accepted deliveries of the SAME two signals. The first
    // pair (above) is a disagreement; the withheld owner result is masked.
    const disclosed = {
        languages: [],
        frameworks: [],
        runtimes: [],
        ecosystems: [],
        tools: [],
        agentEnvironments: [],
    };
    const inspected = (id: string, proposal: 'fix-now' | 'put-in-backlog') => ({
        signalId: id,
        checkStatus: 'checked' as const,
        finding: 'suspected' as const,
        userVerdict: 'fix-now' as const,
        agentSuggestedVerdict: proposal,
        fixStatus: 'deferred' as const,
        signalFeedback: 'ok' as const,
    });
    const issueBoth = () => deliverSignals({ setId: set.id, idempotencyKey: randomUUID(), size: 2 }, account.id, true);

    const agreed = await issueBoth();
    assert.deepEqual(new Set(agreed.signals.map((signal) => signal.id)), new Set([first.id, second.id]));
    const agreedResult = await persistReport(
        {
            requestId: agreed.requestId,
            projectContext: disclosed,
            checks: [inspected(first.id, 'fix-now'), inspected(second.id, 'put-in-backlog')],
        },
        account.id,
    );
    assert.equal(agreedResult.isReported, true, 'a positive recommendation must not trigger a warning');
    assert.equal(
        (
            await db
                .select()
                .from(ContributionRestrictions_Table)
                .where(eq(ContributionRestrictions_Table.userId, account.id))
        ).length,
        0,
        'independent positive recommendations do not trigger withholding',
    );

    const mixed = await issueBoth();
    await persistReport(
        {
            requestId: mixed.requestId,
            projectContext: disclosed,
            checks: [inspected(first.id, 'put-in-backlog'), inspected(second.id, 'fix-now')],
        },
        account.id,
    );

    const distinct = await issueBoth();
    await persistReport(
        {
            requestId: distinct.requestId,
            projectContext: disclosed,
            checks: [
                {
                    ...inspected(first.id, 'fix-now'),
                    userVerdict: 'false-positive',
                    fixStatus: 'skipped',
                },
                {
                    ...inspected(second.id, 'fix-now'),
                    userVerdict: 'too-expensive-to-fix',
                    agentSuggestedVerdict: 'too-expensive-to-fix',
                    fixStatus: 'wont-fix',
                },
            ],
        },
        account.id,
    );

    const skipped = await issueBoth();
    await persistReport(
        {
            requestId: skipped.requestId,
            projectContext: disclosed,
            checks: [
                {
                    signalId: first.id,
                    checkStatus: 'checked',
                    finding: 'not-found',
                    userVerdict: 'skipped',
                    fixStatus: 'skipped',
                    signalFeedback: 'ok',
                },
                {
                    signalId: second.id,
                    checkStatus: 'skipped',
                    finding: 'skipped',
                    userVerdict: 'skipped',
                    fixStatus: 'skipped',
                    signalFeedback: 'not-evaluated',
                },
            ],
        },
        account.id,
    );

    // A new delivered but unreported check holds a legacy-compatible NULL
    // proposal; it contributes no agreement evidence.
    const unansweredDelivery = await issueBoth();
    const pendingAgentProposals = await db
        .select({ proposal: ReviewChecks_Table.agentSuggestedVerdict })
        .from(ReviewChecks_Table)
        .where(eq(ReviewChecks_Table.signalDeliveryId, unansweredDelivery.requestId));
    assert.equal(pendingAgentProposals.length, 2);
    assert.ok(pendingAgentProposals.every((row) => row.proposal === null));

    const readConsensus = () =>
        db
            .select({ id: Signals_Table.id, consensus: Signals_Table.consensusScore })
            .from(Signals_Table)
            .where(inArray(Signals_Table.id, [first.id, second.id]))
            .orderBy(Signals_Table.id);
    const incremental = await readConsensus();
    const actual = new Map(incremental.map((row) => [row.id, row.consensus]));
    // First: one match, three disagreements (including false-positive).
    // Second: two matches and one disagreement; a costly but accepted fix counts.
    assert.equal(actual.get(first.id), (100 * 11) / 24);
    assert.equal(actual.get(second.id), (100 * 12) / 23);
    const [aggregate] = await db
        .select({ consensus: SignalSets_Table.consensusScore })
        .from(SignalSets_Table)
        .where(eq(SignalSets_Table.id, set.id));
    const expectedMean = ((100 * 11) / 24 + (100 * 12) / 23) / 2;
    assert.ok(Math.abs(aggregate!.consensus! - expectedMean) < 1e-10);

    const beforeRebuild = await getScores();
    await rebuildSignalScores(db);
    assert.deepEqual(await readConsensus(), incremental, 'full rebuild must reproduce mixed evidence exactly');
    assert.deepEqual(await getScores(), beforeRebuild, 'set average and all legacy scores must survive rebuild');
});

test('withheld owner verdict masks agent suggestion before warning keys, writes, and idempotent replay', async () => {
    const [account] = await db
        .insert(Users_Table)
        .values({ authIssuer: 'agent-withholding-mask', authSubject: randomUUID() })
        .returning({ id: Users_Table.id });
    assert.ok(account);
    await enableLegacySecReportFixture(account.id);
    await db.insert(Subscriptions_Table).values({
        userId: account.id,
        provider: 'integration',
        providerSubscriptionId: randomUUID(),
        status: 'active',
        currentPeriodEnd: new Date(Date.now() + 86_400_000),
    });

    const issued = await deliverSignals({ signalId, idempotencyKey: randomUUID() }, account.id, true);
    const verdict = {
        signalId,
        checkStatus: 'checked' as const,
        finding: 'suspected' as const,
        userVerdict: 'withheld' as const,
        agentSuggestedVerdict: 'fix-now' as const,
        fixStatus: 'withheld' as const,
        signalFeedback: 'ok' as const,
    };
    const before = await db
        .select({ consensus: Signals_Table.consensusScore })
        .from(Signals_Table)
        .where(eq(Signals_Table.id, signalId));
    const input = { requestId: issued.requestId, projectContext: context, checks: [verdict] };
    const warnedKey = randomUUID();
    await assert.rejects(
        persistReport({ ...input, idempotencyKey: warnedKey }, account.id),
        unavailable('WITHHELD_WARNING'),
    );
    const acceptedKey = randomUUID();
    const result = await persistReport({ ...input, idempotencyKey: acceptedKey }, account.id);
    const [stored] = await db
        .select({ agent: ReviewChecks_Table.agentSuggestedVerdict, owner: ReviewChecks_Table.userVerdict })
        .from(ReviewChecks_Table)
        .where(
            and(eq(ReviewChecks_Table.signalDeliveryId, issued.requestId), eq(ReviewChecks_Table.signalId, signalId)),
        );
    assert.deepEqual(stored, { agent: null, owner: 'withheld' });

    // The transport idempotency key must refer to the canonical masked payload,
    // irrespective of what the agent originally submitted.
    const changedProposal = {
        ...input,
        idempotencyKey: acceptedKey,
        checks: [{ ...verdict, agentSuggestedVerdict: 'put-in-backlog' as const }],
    };
    const replay = await persistReport(changedProposal, account.id);
    assert.equal(replay.requestId, result.requestId);
    assert.equal(replay.isReported, result.isReported);
    assert.equal(replay.reportedChecks, result.reportedChecks);
    assert.equal(replay.remainingChecks, result.remainingChecks);
    await assert.rejects(
        db
            .update(ReviewChecks_Table)
            .set({ agentSuggestedVerdict: 'fix-now' })
            .where(
                and(
                    eq(ReviewChecks_Table.signalDeliveryId, issued.requestId),
                    eq(ReviewChecks_Table.signalId, signalId),
                ),
            ),
        (error: unknown) =>
            (error as { cause?: { code?: string }; code?: string }).code === '23514' ||
            (error as { cause?: { code?: string } }).cause?.code === '23514',
    );

    const after = await db
        .select({ consensus: Signals_Table.consensusScore })
        .from(Signals_Table)
        .where(eq(Signals_Table.id, signalId));
    assert.deepEqual(after, before, 'withheld pairs must not add substantive Consensus evidence');
    await rebuildSignalScores(db);
    assert.deepEqual(
        await db
            .select({ consensus: Signals_Table.consensusScore })
            .from(Signals_Table)
            .where(eq(Signals_Table.id, signalId)),
        before,
        'full rebuild excludes withheld/withheld pairs as well',
    );
});

test('concurrent set membership changes, report and score rebuild preserve current membership and averages', async () => {
    const [account] = await db
        .insert(Users_Table)
        .values({ authIssuer: 'iron-bro-scoring-concurrency', authSubject: randomUUID() })
        .returning({ id: Users_Table.id });
    assert.ok(account);
    await enableLegacySecReportFixture(account.id);
    await db.insert(Subscriptions_Table).values({
        userId: account.id,
        provider: 'integration',
        providerSubscriptionId: randomUUID(),
        status: 'active',
        currentPeriodEnd: new Date(Date.now() + 86_400_000),
    });
    // The legacy catalog importer was removed. Create the three isolated sets
    // directly and exercise current UUID-backed membership changes instead.
    const [signal] = await db
        .insert(Signals_Table)
        .values({
            slug: `concurrent-score-${randomUUID()}`,
            name: 'Concurrency scoring signal',
            summary: 'Regression test for concurrent changes',
            source: 'human',
            category: 'SEC',
            areas: ['backend'],
            problem: 'Test problem',
            consequences: 'Test consequence',
            detection: 'Test detection',
            recommendations: 'Test recommendation',
            exceptions: 'Test exceptions',
            reporter: null,
        })
        .returning({ id: Signals_Table.id });
    assert.ok(signal);
    const signalId = signal.id;
    const [firstSet, secondSet, aggregateSet] = await db
        .insert(SignalSets_Table)
        .values([
            { slug: `scoring-source-a-${randomUUID()}`, name: 'Scoring source A', type: 'book' },
            { slug: `scoring-source-b-${randomUUID()}`, name: 'Scoring source B', type: 'book' },
            { slug: `scoring-aggregate-${randomUUID()}`, name: 'Scoring aggregate', type: 'other' },
        ])
        .returning({ id: SignalSets_Table.id });
    assert.ok(firstSet && secondSet && aggregateSet);
    const firstSetId = firstSet.id;
    const secondSetId = secondSet.id;
    const aggregateSetId = aggregateSet.id;
    await db.insert(SignalSetMembers_Table).values([
        { setId: firstSetId, signalId },
        { setId: aggregateSetId, signalId },
    ]);

    // The test models an atomic membership editor: the shared scoring lock
    // serializes membership changes, reports and rebuilds. The aggregate set
    // is intentionally untouched while the source-set membership moves.
    const moveMembership = (destinationSetId: string) =>
        db.transaction(async (tx) => {
            await tx.execute(
                sql`SELECT pg_advisory_xact_lock(${SIGNAL_SCORING_LOCK_NAMESPACE}, ${SIGNAL_SCORING_LOCK_KEY})`,
            );
            await tx
                .delete(SignalSetMembers_Table)
                .where(
                    and(
                        eq(SignalSetMembers_Table.signalId, signalId),
                        inArray(SignalSetMembers_Table.setId, [firstSetId, secondSetId]),
                    ),
                );
            await tx.insert(SignalSetMembers_Table).values({ setId: destinationSetId, signalId });
            await tx
                .update(SignalSets_Table)
                .set(signalSetScoreAverages())
                .where(inArray(SignalSets_Table.id, [firstSetId, secondSetId]));
        });
    const delivery = await deliverSignals(
        { setId: firstSetId, idempotencyKey: randomUUID(), size: 1 },
        account.id,
        true,
    );
    assert.deepEqual(
        delivery.signals.map((signal) => signal.id),
        [signalId],
    );
    const report = {
        requestId: delivery.requestId,
        projectContext: context,
        checks: [
            {
                signalId,
                checkStatus: 'checked' as const,
                finding: 'suspected' as const,
                userVerdict: 'fix-now' as const,
                agentSuggestedVerdict: 'fix-now' as const,
                fixStatus: 'fixed' as const,
                signalFeedback: 'not-evaluated' as const,
            },
        ],
    };
    const getScoreRows = () =>
        db
            .select({
                id: SignalSets_Table.id,
                weight: SignalSets_Table.weight,
                rating: SignalSets_Table.rating,
                score: SignalSets_Table.performanceScore,
            })
            .from(SignalSets_Table)
            .where(inArray(SignalSets_Table.id, [firstSetId, secondSetId]));
    const checkMembership = async (expectedSetId: string) => {
        const membership = await db
            .select({ setId: SignalSetMembers_Table.setId })
            .from(SignalSetMembers_Table)
            .where(eq(SignalSetMembers_Table.signalId, signalId));
        assert.deepEqual(
            new Set(membership.map((row) => row.setId)),
            new Set([expectedSetId, aggregateSetId]),
            'source-set membership moves while aggregate membership remains attached',
        );
        const scoring = await db
            .select({
                weight: Signals_Table.weight,
                rating: Signals_Table.rating,
                performanceScore: Signals_Table.performanceScore,
            })
            .from(Signals_Table)
            .where(eq(Signals_Table.id, signalId));
        assert.equal(scoring[0]?.weight, 5);
        assert.equal(scoring[0]?.rating, 5 / 21);
        const rows = await getScoreRows();
        for (const row of rows) {
            const isActive = row.id === expectedSetId;
            assert.equal(row.weight, isActive ? 5 : 0);
            assert.equal(row.rating, isActive ? scoring[0]!.rating : 0);
            assert.equal(row.score, isActive ? scoring[0]!.performanceScore : 0);
        }
    };

    // Hold the shared advisory lock to force both operations to queue before a
    // deterministic release. Neither membership edits nor reports may complete early.
    let reportCompleted = false;
    let membershipCompleted = false;
    let reporting!: ReturnType<typeof saveReport>;
    let moving!: ReturnType<typeof moveMembership>;
    await db.transaction(async (tx) => {
        await tx.execute(
            sql`SELECT pg_advisory_xact_lock(${SIGNAL_SCORING_LOCK_NAMESPACE}, ${SIGNAL_SCORING_LOCK_KEY})`,
        );
        reporting = saveReport(report, account.id).then((result) => {
            reportCompleted = true;
            return result;
        });
        moving = moveMembership(secondSetId).then((result) => {
            membershipCompleted = true;
            return result;
        });
        await new Promise((resolve) => setTimeout(resolve, 100));
        assert.equal(reportCompleted, false, 'report must wait for the shared scoring lock');
        assert.equal(membershipCompleted, false, 'membership change must wait for the shared scoring lock');
    });
    await Promise.all([reporting, moving]);
    await checkMembership(secondSetId);

    // Concurrent membership editing and rebuild must complete without a deadlock.
    await Promise.all([moveMembership(firstSetId), rebuildSignalScores(db)]);
    await checkMembership(firstSetId);
});

test('exact signalId delivers only the selected published signal for Free, Premium and a logical review', async () => {
    // Other tests deliberately change the shared users' subscription state.
    // Dedicated fixture accounts make this exact-selection test independent.
    const [freeOwner, premiumOwner] = await db
        .insert(Users_Table)
        .values([
            { authIssuer: 'single-signal-integration', authSubject: randomUUID() },
            { authIssuer: 'single-signal-integration', authSubject: randomUUID() },
        ])
        .returning({ id: Users_Table.id });
    assert.ok(freeOwner && premiumOwner);
    await db.insert(Subscriptions_Table).values({
        userId: premiumOwner.id,
        provider: 'integration',
        providerSubscriptionId: randomUUID(),
        status: 'active',
        currentPeriodEnd: new Date(Date.now() + 86_400_000),
    });

    const free = await deliverSignals({ signalId: otherSignalId, idempotencyKey: randomUUID() }, freeOwner.id, false);
    const validatedFree = GetSignalsApi_Response_Schema.parse(free);
    assert.deepEqual(
        validatedFree.signals.map((signal) => signal.id),
        [otherSignalId],
    );
    assert.deepEqual(validatedFree.pagination, { totalMatches: 1, hasMore: false, nextCursor: null });

    const premium = await deliverSignals({ signalId, idempotencyKey: randomUUID() }, premiumOwner.id, true);
    const validatedPremium = GetSignalsPremiumApi_Response_Schema.parse(premium);
    assert.deepEqual(
        validatedPremium.signals.map((signal) => signal.id),
        [signalId],
    );
    assert.equal(validatedPremium.pagination.totalMatches, 1);

    const intent = { signalId: otherSignalId, size: 1, idempotencyKey: randomUUID() };
    const firstReview = GetReviewSignals_Output_Schema.parse(
        await deliverSignals(intent, premiumOwner.id, true, 'new'),
    );
    assert.deepEqual(
        firstReview.signals.map((signal) => signal.id),
        [otherSignalId],
    );
    assert.equal(firstReview.pagination.totalMatches, 1);
    assert.equal(firstReview.pagination.hasMore, false);
    const replay = GetReviewSignals_Output_Schema.parse(await deliverSignals(intent, premiumOwner.id, true, 'new'));
    assert.equal(replay.requestId, firstReview.requestId);
    assert.equal(replay.reviewSessionId, firstReview.reviewSessionId);

    const [check] = await db
        .select({ signalId: ReviewChecks_Table.signalId })
        .from(ReviewChecks_Table)
        .where(eq(ReviewChecks_Table.signalDeliveryId, firstReview.requestId));
    assert.equal(check?.signalId, otherSignalId, 'the review must contain exactly the requested signal');
});
