import assert from 'node:assert/strict';
import express from 'express';
import supertest from 'supertest';
import { mcpApiBase, mcpApiRoutes } from '@iron-bro/api/mcp';
import {
    GetSignalsApi_Response_Schema,
    GetSignalsPremiumApi_Response_Schema,
    GetReviewSignalsApi_Response_Schema,
    GetSampledSignalsApi_Response_Schema,
    ReportApi_Response_Schema,
} from '@iron-bro/contracts/api';
import { getSignalsRouter } from '../../routes/mcp/getSignals/getSignals.js';
import { getSignalsPremiumRouter } from '../../routes/mcp/getSignalsPremium/getSignalsPremium.js';
import { getReviewSignalsRouter } from '../../routes/mcp/reviewSessions/reviewSessions.js';
import { getSampledSignalsRouter } from '../../routes/mcp/sampleSignals/sampleSignals.js';
import { reportRouter } from '../../routes/mcp/report/report.js';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { after, before, test } from 'node:test';
import { and, eq, inArray, sql } from 'drizzle-orm';
import { AddSignal_Validation_Schema, GetReviewSignals_Output_Schema } from '@iron-bro/contracts/mcp';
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
    ReviewSessionStatistics_Table,
    ReviewCiTokens_Table,
    ReviewProfiles_Table,
    ReviewSessions_Table,
    Publications_Table,
    SignalProposalPublications_Table,
} from '@iron-bro/db/restricted';
import { db, postgres, closeDatabaseConnection } from '../../lib/postgres.js';
import { SIGNAL_SCORING_LOCK_NAMESPACE, SIGNAL_SCORING_LOCK_KEY } from '@iron-bro/db/safe';
import { importReviewedCatalogWithIds } from '../../../../db-migrations/importCatalog.js';
import { deliverSignals, proposeSignal, saveReport as persistReport } from './mcp.service.js';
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

/** Legacy behavior assertions intentionally complete the server's two-intent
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
            remediation: 'Test remediation',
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
            remediation: 'Second remediation',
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
        .where(eq(SignalDeliveries_Table.userId, freeUser));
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
    await updateReviewSharing(first.reviewSessionId!, freeUser, 'disable');
    await assert.rejects(getPublicReviewSummary(sharePath.split('/').at(-1)!), unavailable('REVIEW_NOT_FOUND'));
    assert.equal((await getReviewDetails(first.reviewSessionId!, freeUser)).review.visibility, 'unlisted');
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
        .where(eq(SignalDeliveries_Table.userId, racingUser));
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

test('canonical proposal publications deduplicate partial, concurrent and trusted matching sources', async () => {
    const url = 'https://example.org/integration-canonical-source';
    const article = { type: 'article' as const, title: 'Canonical integration publication', url };
    const input = (source: typeof article & { year?: number }) =>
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
            detection: 'Inspect normalized publication links',
            remediation: 'Reuse canonical source identity',
            exceptions: 'Distinct publications need evidence of a different edition',
            supportingPublications: [source],
            attributeToMyAccount: false,
        });
    const [first, second] = await Promise.all([
        proposeSignal(input(article), freeUser),
        proposeSignal(input({ ...article, year: 2025 }), freeUser),
    ]);
    assert.notEqual(first.proposalId, second.proposalId);
    await proposeSignal(input(article), freeUser);
    const stored = await db.select().from(Publications_Table).where(eq(Publications_Table.url, url));
    assert.equal(stored.length, 1, 'partial metadata and repeated requests must not duplicate a canonical source');
    assert.equal(stored[0]!.year, 2025, 'later verified metadata fills missing fields');
    const links = await db
        .select()
        .from(SignalProposalPublications_Table)
        .where(eq(SignalProposalPublications_Table.publicationId, stored[0]!.id));
    assert.equal(links.length, 3, 'multiple proposals must reuse the same publication UUID');
    await assert.rejects(
        proposeSignal(input({ ...article, title: 'Unrelated article with same URL' }), freeUser),
        unavailable('PUBLICATION_CONFLICT'),
    );
    const after = await db.select().from(Publications_Table).where(eq(Publications_Table.url, url));
    assert.equal(after.length, 1);

    // Real MCP proposal persistence must also reuse a pre-existing trusted article,
    // not just the same source created by earlier proposals.
    const trustedUrl = 'https://example.org/integration-trusted-article';
    const trustedArticle = { ...article, url: trustedUrl };
    const [trusted] = await db
        .insert(Publications_Table)
        .values({ slug: 'integration-trusted-canonical-source', ...trustedArticle })
        .returning({ id: Publications_Table.id });
    assert.ok(trusted);
    const later = await proposeSignal(input(trustedArticle), freeUser);
    const trustedLinks = await db
        .select()
        .from(SignalProposalPublications_Table)
        .where(eq(SignalProposalPublications_Table.proposalId, later.proposalId));
    assert.equal(trustedLinks.length, 1);
    assert.equal(trustedLinks[0]!.publicationId, trusted.id, 'MCP proposal must reuse editorial source UUID');
    assert.equal(
        (await db.select().from(Publications_Table).where(eq(Publications_Table.url, trustedUrl))).length,
        1,
        'proposal must not duplicate trusted publication identity',
    );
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
        userVerdict: finding === 'suspected' ? ('confirmed' as const) : ('withheld' as const),
        fixStatus: finding === 'suspected' ? ('fixed' as const) : ('withheld' as const),
        userNote: finding === 'suspected' ? 'Human verified' : undefined,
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
            user_note text, signal_feedback text
        )`);
        await client.query(`CREATE TEMP TABLE signal_statistics (
            signal_id uuid, parameter text, value text, count bigint
        )`);
        const id = '00000000-0000-4000-8000-000000000001';
        await client.query(
            `
            INSERT INTO review_checks
                (signal_id, check_status, finding, user_verdict, fix_status, user_note, signal_feedback)
            VALUES
                ($1, 'served', NULL, NULL, NULL, NULL, NULL),
                ($1, 'withheld', 'withheld', 'withheld', 'withheld', 'withheld', 'withheld'),
                ($1, 'checked', 'not-found', 'skipped', 'skipped', 'skipped', NULL)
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
            userNote: 'skipped',
            signalFeedback: null,
            signalFeedbackNote: null,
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

test('real MCP HTTP operations and idempotent replays satisfy all four canonical delivery contracts', async () => {
    const [freeAccount] = await db
        .insert(Users_Table)
        .values({ authIssuer: 'delivery-contract-integration', authSubject: randomUUID() })
        .returning({ id: Users_Table.id });
    if (!freeAccount) throw new Error('Could not create Free delivery fixture');

    // Test-only verified identity injection; production authentication is covered
    // separately by the route authorization tests. These are REAL business routes.
    const routeApp = (userId: string) => {
        const app = express();
        app.use(express.json());
        app.use(mcpApiBase, (req, _res, next) => {
            Object.assign(req, { mcpUserId: userId });
            next();
        });
        app.use(
            mcpApiBase,
            getSignalsRouter,
            getSignalsPremiumRouter,
            getReviewSignalsRouter,
            getSampledSignalsRouter,
            reportRouter,
        );
        return app;
    };
    const freeApp = routeApp(freeAccount.id);
    const premiumApp = routeApp(paidUser);
    const query = (idempotencyKey: string) => ({ idempotencyKey, category: 'SEC', size: 1 });

    const freeRequest = { ...query(randomUUID()), size: 2 };
    const firstFree = await supertest(freeApp).post(mcpApiRoutes.getSignals).send(freeRequest);
    assert.equal(firstFree.status, 200);
    assert.deepEqual(firstFree.body, GetSignalsApi_Response_Schema.parse(firstFree.body));
    assert.equal(firstFree.body.isPremium, false);
    assert.equal(firstFree.body.signals.length, 2);
    const replayFree = await supertest(freeApp).post(mcpApiRoutes.getSignals).send(freeRequest);
    assert.equal(replayFree.status, 200);
    assert.deepEqual(replayFree.body, firstFree.body);

    const secondFreeRequest = query(randomUUID());
    const blocked = await supertest(freeApp).post(mcpApiRoutes.getSignals).send(secondFreeRequest);
    assert.equal(blocked.status, 409);
    assert.equal(blocked.body.code, 'REPORT_REQUIRED');
    // Canonical HTTP transport/replay uses an ordinary disclosed outcome; the
    // separate lifecycle acceptance suite asserts two-intent WITHHELD_WARNING.
    const disclosedCheck = (signalId: string) => ({
        signalId,
        checkStatus: 'skipped' as const,
        finding: 'skipped' as const,
        userVerdict: 'skipped' as const,
        fixStatus: 'skipped' as const,
        signalFeedback: 'not-evaluated' as const,
    });
    const disclosedContext = {
        languages: [],
        frameworks: [],
        runtimes: [],
        ecosystems: [],
        tools: [],
        agentEnvironments: [],
    };
    const reportWire = {
        requestId: firstFree.body.requestId,
        checks: [disclosedCheck(firstFree.body.signals[0].id)],
        projectContext: disclosedContext,
    };
    const malformedReport = await supertest(freeApp)
        .post(mcpApiRoutes.report)
        .send({ ...reportWire, company: 'PrivateExampleCompany' });
    assert.equal(malformedReport.status, 400);
    assert.equal(malformedReport.body.code, 'INVALID_ARGUMENTS');
    const reportResponse = await supertest(freeApp).post(mcpApiRoutes.report).send(reportWire);
    assert.equal(reportResponse.status, 200);
    assert.equal(ReportApi_Response_Schema.parse(reportResponse.body).isReported, false);
    assert.equal(reportResponse.body.remainingChecks, 1);
    const reportRetry = await supertest(freeApp).post(mcpApiRoutes.report).send(reportWire);
    assert.equal(reportRetry.status, 200);
    assert.deepEqual(reportRetry.body, reportResponse.body);
    const stillBlocked = await supertest(freeApp).post(mcpApiRoutes.getSignals).send(secondFreeRequest);
    assert.equal(stillBlocked.status, 409);
    assert.equal(stillBlocked.body.code, 'REPORT_REQUIRED');
    const finalReport = await supertest(freeApp)
        .post(mcpApiRoutes.report)
        .send({
            ...reportWire,
            checks: [disclosedCheck(firstFree.body.signals[1].id)],
        });
    assert.equal(finalReport.status, 200);
    assert.equal(ReportApi_Response_Schema.parse(finalReport.body).isReported, true);
    assert.equal(finalReport.body.remainingChecks, 0);
    const afterReport = await supertest(freeApp).post(mcpApiRoutes.getSignals).send(secondFreeRequest);
    assert.equal(afterReport.status, 200);

    const premiumRequest = query(randomUUID());
    const firstPremium = await supertest(premiumApp).post(mcpApiRoutes.getSignalsPremium).send(premiumRequest);
    assert.equal(firstPremium.status, 200);
    assert.deepEqual(firstPremium.body, GetSignalsPremiumApi_Response_Schema.parse(firstPremium.body));
    assert.equal(firstPremium.body.isPremium, true);
    const replayPremium = await supertest(premiumApp).post(mcpApiRoutes.getSignalsPremium).send(premiumRequest);
    assert.deepEqual(replayPremium.body, firstPremium.body);

    const reviewRequest = { ...query(randomUUID()), reviewSessionId: 'new' };
    const firstReview = await supertest(premiumApp).post(mcpApiRoutes.getReviewSignals).send(reviewRequest);
    assert.equal(firstReview.status, 200);
    assert.deepEqual(firstReview.body, GetReviewSignalsApi_Response_Schema.parse(firstReview.body));
    assert.ok(firstReview.body.reviewSessionId);
    const replayReview = await supertest(premiumApp).post(mcpApiRoutes.getReviewSignals).send(reviewRequest);
    assert.equal(replayReview.status, 200);
    assert.deepEqual(replayReview.body, firstReview.body);

    const sampledRequest = {
        ...query(randomUUID()),
        reviewSessionId: firstReview.body.reviewSessionId,
        mode: 'random',
        seed: 'contract-replay-integration',
    };
    const firstSample = await supertest(premiumApp).post(mcpApiRoutes.getSampledSignals).send(sampledRequest);
    assert.equal(firstSample.status, 200);
    assert.deepEqual(firstSample.body, GetSampledSignalsApi_Response_Schema.parse(firstSample.body));
    assert.equal(firstSample.body.sampling.requestedMode, 'random');
    const replaySample = await supertest(premiumApp).post(mcpApiRoutes.getSampledSignals).send(sampledRequest);
    assert.equal(replaySample.status, 200);
    assert.deepEqual(replaySample.body, firstSample.body);

    for (const wire of [firstFree.body, firstPremium.body, firstReview.body, firstSample.body]) {
        assert.equal(Object.hasOwn(wire, 'userId'), false);
        assert.equal(Object.hasOwn(wire, 'issuanceFingerprint'), false);
        assert.equal(Object.hasOwn(wire, 'shareTokenHash'), false);
        for (const signal of wire.signals) {
            assert.equal(Object.hasOwn(signal, 'reporterUserId'), false);
            assert.equal(Object.hasOwn(signal, 'createdAt'), false);
        }
    }
    const [stored] = await db
        .select({ issuanceResponse: SignalDeliveries_Table.issuanceResponse })
        .from(SignalDeliveries_Table)
        .where(eq(SignalDeliveries_Table.id, firstReview.body.requestId));
    assert.ok(stored?.issuanceResponse);
    assert.equal(Object.hasOwn(stored.issuanceResponse, 'sharePath'), false);
});

test('CI results require current subscription, including after token issuance', async () => {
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
    const revoked = await issueReviewCiToken({ reviewSessionId: issued.reviewSessionId! }, paidUser);
    await revokeReviewCiToken({ tokenId: revoked.tokenId }, paidUser);
    await assert.rejects(
        getAuthenticatedCiResults(revoked.token, issued.reviewSessionId!),
        unavailable('UNAUTHORIZED'),
    );
    const expired = await issueReviewCiToken({ reviewSessionId: issued.reviewSessionId! }, paidUser);
    await db
        .update(ReviewCiTokens_Table)
        .set({ expiresAt: new Date(Date.now() - 1000) })
        .where(eq(ReviewCiTokens_Table.id, expired.tokenId));
    await assert.rejects(
        getAuthenticatedCiResults(expired.token, issued.reviewSessionId!),
        unavailable('UNAUTHORIZED'),
    );
    await assert.rejects(getAuthenticatedCiResults(ci.token, randomUUID()), unavailable('UNAUTHORIZED'));
    await assert.rejects(revokeReviewCiToken({ tokenId: ci.tokenId }, stranger), unavailable('TOKEN_NOT_FOUND'));
    await db
        .update(Subscriptions_Table)
        .set({ currentPeriodEnd: new Date(Date.now() - 60_000) })
        .where(eq(Subscriptions_Table.userId, paidUser));
    await assert.rejects(getAuthenticatedCiResults(ci.token, issued.reviewSessionId!), unavailable('PREMIUM_REQUIRED'));
    await assert.rejects(
        issueReviewCiToken({ reviewSessionId: issued.reviewSessionId! }, paidUser),
        unavailable('PREMIUM_REQUIRED'),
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
        remediation: 'Test remediation',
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
                userVerdict: 'confirmed' as const,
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
            })
            .from(Signals_Table)
            .where(eq(Signals_Table.id, first.id)),
        sets: await db
            .select({
                weight: SignalSets_Table.weight,
                rating: SignalSets_Table.rating,
                score: SignalSets_Table.performanceScore,
            })
            .from(SignalSets_Table)
            .where(eq(SignalSets_Table.id, set.id)),
    });
    const before = await getScores();
    assert.equal(before.signals[0]?.weight, 5);
    assert.equal(before.signals[0]?.rating, 5 / 21);
    assert.equal(before.signals[0]?.score, (5 / 21) * Math.log10(2));
    assert.equal(before.sets[0]?.weight, 2.5);
    assert.equal(before.sets[0]?.rating, 5 / 42);
    assert.equal(before.sets[0]?.score, (5 / 42) * Math.log10(2));

    await saveReport(report, account.id);
    assert.deepEqual(await getScores(), before, 'duplicate reports cannot accrue scores');
    await rebuildSignalScores(db);
    assert.deepEqual(await getScores(), before, 'rebuild must reproduce first-report metrics');
});

test('concurrent catalog import, report and score rebuild preserve current set membership and averages', async () => {
    const [account] = await db
        .insert(Users_Table)
        .values({ authIssuer: 'iron-bro-scoring-concurrency', authSubject: randomUUID() })
        .returning({ id: Users_Table.id });
    assert.ok(account);
    await db.insert(Subscriptions_Table).values({
        userId: account.id,
        provider: 'integration',
        providerSubscriptionId: randomUUID(),
        status: 'active',
        currentPeriodEnd: new Date(Date.now() + 86_400_000),
    });
    const authored = {
        slug: `concurrent-score-${randomUUID()}`,
        name: 'Concurrency scoring signal',
        summary: 'Regression test for concurrent changes',
        source: 'human' as const,
        category: 'SEC' as const,
        areas: ['backend' as const],
        problem: 'Test problem',
        consequences: 'Test consequence',
        detection: 'Test detection',
        remediation: 'Test remediation',
        exceptions: 'Test exceptions',
        supportingPublications: null,
        reporter: null,
    };
    const assigned = (setSlug: string) => importReviewedCatalogWithIds(db, [{ signal: authored, setSlugs: [setSlug] }]);
    const imported = await assigned('clean-code-1e');
    const firstSetId = imported.setIds['clean-code-1e'];
    const secondSetId = imported.setIds['clean-code-2e'];
    const uncleBobSetId = imported.setIds['unclebob-signals'];
    const signalId = imported.signalIds.get(authored.slug)!;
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
                userVerdict: 'confirmed' as const,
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
            new Set([expectedSetId, uncleBobSetId]),
            'sourcebook membership moves while Uncle Bob aggregate remains attached',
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
    // deterministic release. The importer and report must not complete early.
    let reportCompleted = false;
    let importCompleted = false;
    let reporting!: ReturnType<typeof saveReport>;
    let importing!: ReturnType<typeof assigned>;
    await db.transaction(async (tx) => {
        await tx.execute(
            sql`SELECT pg_advisory_xact_lock(${SIGNAL_SCORING_LOCK_NAMESPACE}, ${SIGNAL_SCORING_LOCK_KEY})`,
        );
        reporting = saveReport(report, account.id).then((result) => {
            reportCompleted = true;
            return result;
        });
        importing = assigned('clean-code-2e').then((result) => {
            importCompleted = true;
            return result;
        });
        await new Promise((resolve) => setTimeout(resolve, 100));
        assert.equal(reportCompleted, false, 'report must wait for the shared scoring lock');
        assert.equal(importCompleted, false, 'import must wait for the shared scoring lock');
    });
    await Promise.all([reporting, importing]);
    await checkMembership(secondSetId);

    // The rebuild used to lock member rows before set rows, the reverse of
    // the importer. Concurrent operations must complete without a deadlock.
    await Promise.all([assigned('clean-code-1e'), rebuildSignalScores(db)]);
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
