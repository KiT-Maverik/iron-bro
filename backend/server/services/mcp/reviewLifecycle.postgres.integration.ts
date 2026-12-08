import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import { eq, inArray } from 'drizzle-orm';
import {
    ContributionRestrictions_Table,
    ReviewChecks_Table,
    ReviewSessions_Table,
    ReviewLifecycleIntents_Table,
    SignalStatistics_Table,
    SignalDeliveries_Table,
    Subscriptions_Table,
    Signals_Table,
    Users_Table,
} from '@iron-bro/db/restricted';
import { closeDatabaseConnection, db } from '../../lib/postgres.js';
import { createFrozenReviewSelection, issueFrozenReviewBatch } from './frozenReviewSelection.service.js';
import { closeReviewSession, completeReviewSession } from './reviewSession.service.js';
import { getReviewAssignmentProgress } from './reviewAssignments.service.js';
import { saveReport } from './mcp.service.js';
import { deliverSignals } from './legacyIssuance.test.js';
import { McpHttpError } from './mcp.errors.js';

if (!process.env.DATABASE_URL) throw new Error('Lifecycle integration tests require disposable DATABASE_URL');

const users: string[] = [];
let ordinaryId: string;
const context = {
    languages: [] as string[],
    frameworks: [] as string[],
    runtimes: [] as string[],
    ecosystems: [] as string[],
    tools: [] as string[],
    agentEnvironments: [] as string[],
};
const undisclosed = { ...context, languages: 'withheld' as const };
const withheldAll = {
    languages: 'withheld' as const,
    frameworks: 'withheld' as const,
    runtimes: 'withheld' as const,
    ecosystems: 'withheld' as const,
    tools: 'withheld' as const,
    agentEnvironments: 'withheld' as const,
};
const withheld = (signalId: string, signalFeedback = 'ok' as const) => ({
    signalId,
    checkStatus: 'withheld' as const,
    finding: 'withheld' as const,
    userVerdict: 'withheld' as const,
    agentSuggestedVerdict: 'withheld' as const,
    fixStatus: 'withheld' as const,
    signalFeedback,
});
const skipped = (signalId: string) => ({
    signalId,
    checkStatus: 'skipped' as const,
    finding: 'skipped' as const,
    userVerdict: 'skipped' as const,
    agentSuggestedVerdict: 'skipped' as const,
    fixStatus: 'skipped' as const,
    signalFeedback: 'ok' as const,
});
async function issue(userId: string, signalId: string) {
    const review = await createFrozenReviewSelection(
        {
            signalId,
            idempotencyKey: randomUUID(),
        },
        userId,
        false,
    );
    const receipt = await issueFrozenReviewBatch(review.reviewSessionId, userId, randomUUID());
    return { review, receipt };
}
function isWarning(code: string) {
    return (error: unknown) => error instanceof McpHttpError && error.code === code;
}

before(async () => {
    const owners = await db
        .insert(Users_Table)
        .values(
            Array.from({ length: 9 }, () => ({
                authIssuer: 'lifecycle-acceptance',
                authSubject: randomUUID(),
            })),
        )
        .returning({ id: Users_Table.id });
    users.push(...owners.map((x) => x.id));
    const suffix = randomUUID().replaceAll('-', '');
    const [ordinary] = await db
        .insert(Signals_Table)
        .values({
            slug: 'lifecycle-ordinary-' + suffix,
            name: 'Ordinary lifecycle fixture',
            summary: 'Ordinary check',
            source: 'human',
            category: 'CDQ',
            areas: ['backend'],
            problem: 'A test problem',
            consequences: 'A test consequence',
            detection: 'A test detection',
            recommendations: 'A test remediation',
            exceptions: 'A test exception',
            reporter: null,
        })
        .returning({ id: Signals_Table.id });
    ordinaryId = ordinary!.id;
    await db.insert(Subscriptions_Table).values({
        userId: users[6]!,
        provider: 'integration',
        providerSubscriptionId: randomUUID(),
        status: 'active',
        currentPeriodEnd: new Date(Date.now() + 86_400_000),
    });
});

after(async () => {
    // Do not leak catalog fixture signals into other suites' candidate counts.
    await db.delete(ReviewLifecycleIntents_Table).where(inArray(ReviewLifecycleIntents_Table.userId, users));
    await db.delete(SignalDeliveries_Table).where(inArray(SignalDeliveries_Table.userId, users));
    await db.delete(ReviewSessions_Table).where(inArray(ReviewSessions_Table.userId, users));
    await db.delete(ContributionRestrictions_Table).where(inArray(ContributionRestrictions_Table.userId, users));
    await db.delete(Subscriptions_Table).where(inArray(Subscriptions_Table.userId, users));
    await db.delete(SignalStatistics_Table).where(eq(SignalStatistics_Table.signalId, ordinaryId));
    await db.delete(Signals_Table).where(eq(Signals_Table.id, ordinaryId));
    await db.delete(Users_Table).where(inArray(Users_Table.id, users));
    await closeDatabaseConnection();
});

test('ordinary withheld first warning never writes the outcome/penalty; second distinct intent accepts once', async () => {
    const owner = users[0]!;
    const { review, receipt } = await issue(owner, ordinaryId);
    const idempotencyKey = randomUUID();
    const input = {
        requestId: receipt.requestId,
        idempotencyKey,
        checks: [withheld(ordinaryId)],
        projectContext: withheldAll,
    };
    await assert.rejects(saveReport(input, owner), isWarning('WITHHELD_WARNING'));
    const [check] = await db
        .select()
        .from(ReviewChecks_Table)
        .where(eq(ReviewChecks_Table.signalDeliveryId, receipt.requestId));
    assert.equal(check?.checkStatus, 'served');
    const [delivery] = await db
        .select()
        .from(SignalDeliveries_Table)
        .where(eq(SignalDeliveries_Table.id, receipt.requestId));
    assert.deepEqual(delivery?.projectContext, {});
    const [restrictionBefore] = await db
        .select()
        .from(ContributionRestrictions_Table)
        .where(eq(ContributionRestrictions_Table.userId, owner));
    assert.equal(restrictionBefore, undefined);

    await assert.rejects(saveReport(input, owner), isWarning('WITHHELD_WARNING'));
    const acceptedKey = randomUUID();
    const accepted = await saveReport({ ...input, idempotencyKey: acceptedKey }, owner);
    assert.equal(accepted.isReported, true);
    await assert.rejects(saveReport(input, owner), isWarning('WITHHELD_WARNING'));
    assert.equal((await saveReport({ ...input, idempotencyKey: acceptedKey }, owner)).isReported, true);
    const [restrictionAfter] = await db
        .select()
        .from(ContributionRestrictions_Table)
        .where(eq(ContributionRestrictions_Table.userId, owner));
    assert.ok(restrictionAfter?.expiresAt.getTime() > Date.now());
    const [session] = await db
        .select()
        .from(ReviewSessions_Table)
        .where(eq(ReviewSessions_Table.id, review.reviewSessionId));
    assert.equal(session?.status, 'completed');
    const [checkAfter] = await db
        .select()
        .from(ReviewChecks_Table)
        .where(eq(ReviewChecks_Table.signalDeliveryId, receipt.requestId));
    assert.equal(checkAfter?.checkStatus, 'withheld');
});

test('context-only withheld warning accepts other facets; valid disclosure replaces pending withheld without penalty', async () => {
    const owner = users[1]!;
    const { review, receipt } = await issue(owner, ordinaryId);
    const key = randomUUID();
    await assert.rejects(
        saveReport(
            {
                requestId: receipt.requestId,
                idempotencyKey: key,
                checks: [skipped(ordinaryId)],
                projectContext: undisclosed,
            },
            owner,
        ),
        isWarning('WITHHELD_WARNING'),
    );
    const [partial] = await db
        .select()
        .from(SignalDeliveries_Table)
        .where(eq(SignalDeliveries_Table.id, receipt.requestId));
    assert.equal('languages' in partial!.projectContext, false);
    assert.equal(Object.keys(partial!.projectContext).length, 5);
    const partialProgress = await getReviewAssignmentProgress(review.reviewSessionId, owner);
    assert.equal(partialProgress.issued, 1);
    assert.equal(partialProgress.reported, 1, 'check status is recorded');
    assert.equal(partialProgress.pending, 0, 'no check outcome is missing');
    assert.equal(partialProgress.pendingDeliveries, 1, 'mandatory context is still incomplete');
    assert.equal(
        (
            await saveReport(
                {
                    requestId: receipt.requestId,
                    idempotencyKey: randomUUID(),
                    checks: [skipped(ordinaryId)],
                    projectContext: context,
                },
                owner,
            )
        ).isReported,
        true,
    );
    const [restriction] = await db
        .select()
        .from(ContributionRestrictions_Table)
        .where(eq(ContributionRestrictions_Table.userId, owner));
    assert.equal(restriction, undefined);
    await assert.rejects(
        saveReport(
            {
                requestId: receipt.requestId,
                idempotencyKey: key,
                checks: [skipped(ordinaryId)],
                projectContext: undisclosed,
            },
            owner,
        ),
        isWarning('WITHHELD_WARNING'),
    );
});

test('independent signal-document feedback withholding requires two deliberate intents', async () => {
    const owner = users[2]!;
    const { receipt } = await issue(owner, ordinaryId);
    const key = randomUUID();
    const feedbackWithheld = { ...skipped(ordinaryId), signalFeedback: 'withheld' as const };
    await assert.rejects(
        saveReport(
            {
                requestId: receipt.requestId,
                idempotencyKey: key,
                checks: [feedbackWithheld],
                projectContext: context,
            },
            owner,
        ),
        isWarning('WITHHELD_WARNING'),
    );
    const [served] = await db
        .select()
        .from(ReviewChecks_Table)
        .where(eq(ReviewChecks_Table.signalDeliveryId, receipt.requestId));
    assert.equal(served?.checkStatus, 'served');
    const completed = await saveReport(
        {
            requestId: receipt.requestId,
            idempotencyKey: randomUUID(),
            checks: [feedbackWithheld],
            projectContext: context,
        },
        owner,
    );
    assert.equal(completed.isReported, true);
    const [restriction] = await db
        .select()
        .from(ContributionRestrictions_Table)
        .where(eq(ContributionRestrictions_Table.userId, owner));
    assert.ok(restriction);
});

test('early close warns once, replay cannot count as consent, deliberate second close cancels without fake results', async () => {
    const owner = users[3]!;
    const { review, receipt } = await issue(owner, ordinaryId);
    const key = randomUUID();
    await assert.rejects(closeReviewSession(review.reviewSessionId, owner, key), isWarning('CLOSE_WARNING'));
    await assert.rejects(closeReviewSession(review.reviewSessionId, owner, key), isWarning('CLOSE_WARNING'));
    const [opened] = await db
        .select()
        .from(ReviewSessions_Table)
        .where(eq(ReviewSessions_Table.id, review.reviewSessionId));
    assert.equal(opened?.status, 'open');
    await assert.rejects(
        closeReviewSession(review.reviewSessionId, users[4]!, randomUUID()),
        isWarning('REVIEW_NOT_FOUND'),
    );
    const closed = await closeReviewSession(review.reviewSessionId, owner, randomUUID());
    assert.equal(closed.review.status, 'cancelled');
    await assert.rejects(closeReviewSession(review.reviewSessionId, owner, key), isWarning('CLOSE_WARNING'));
    const [pendingCheck] = await db
        .select()
        .from(ReviewChecks_Table)
        .where(eq(ReviewChecks_Table.signalDeliveryId, receipt.requestId));
    assert.equal(pendingCheck?.checkStatus, 'served');
    const [restriction] = await db
        .select()
        .from(ContributionRestrictions_Table)
        .where(eq(ContributionRestrictions_Table.userId, owner));
    assert.ok(restriction?.expiresAt.getTime() > Date.now());
});

test('early close before first delivery is penalty-free and never a completed review', async () => {
    const owner = users[5]!;
    const review = await createFrozenReviewSelection(
        {
            signalId: ordinaryId,
            idempotencyKey: randomUUID(),
        },
        owner,
        false,
    );
    const closed = await closeReviewSession(review.reviewSessionId, owner, randomUUID());
    assert.equal(closed.review.status, 'cancelled');
    const [restriction] = await db
        .select()
        .from(ContributionRestrictions_Table)
        .where(eq(ContributionRestrictions_Table.userId, owner));
    assert.equal(restriction, undefined);
});

test('Premium sequential completion refuses unreported checks and missing context, then finishes cleanly', async () => {
    const owner = users[6]!;
    const review = await createFrozenReviewSelection(
        { signalId: ordinaryId, idempotencyKey: randomUUID() },
        owner,
        true,
    );
    const receipt = await issueFrozenReviewBatch(review.reviewSessionId, owner, randomUUID());
    await assert.rejects(
        completeReviewSession({ reviewSessionId: review.reviewSessionId }, owner),
        isWarning('REPORT_REQUIRED'),
    );
    const input = {
        requestId: receipt.requestId,
        idempotencyKey: randomUUID(),
        checks: [skipped(ordinaryId)],
        projectContext: undisclosed,
    };
    await assert.rejects(saveReport(input, owner), isWarning('WITHHELD_WARNING'));
    const [pending] = await db
        .select()
        .from(SignalDeliveries_Table)
        .where(eq(SignalDeliveries_Table.id, receipt.requestId));
    assert.equal(pending?.isReported, false);
    const [reportedCheck] = await db
        .select()
        .from(ReviewChecks_Table)
        .where(eq(ReviewChecks_Table.signalDeliveryId, receipt.requestId));
    assert.equal(reportedCheck?.checkStatus, 'skipped', 'unrelated checked outcome is saved');
    await assert.rejects(
        completeReviewSession({ reviewSessionId: review.reviewSessionId }, owner),
        isWarning('REPORT_REQUIRED'),
    );
    const done = await saveReport(
        {
            requestId: receipt.requestId,
            checks: [],
            projectContext: context,
        },
        owner,
    );
    assert.equal(done.isReported, true);
    const completed = await completeReviewSession({ reviewSessionId: review.reviewSessionId }, owner);
    assert.equal(completed.review.status, 'completed');
    assert.equal(completed.review.pending, 0);
});

test('model provenance first write, identical retry and changed provenance are immutable', async () => {
    const owner = users[7]!;
    const issued = await deliverSignals(
        {
            signalId: ordinaryId,
            idempotencyKey: randomUUID(),
            size: 1,
        },
        owner,
        false,
    );
    const modelProvenance = {
        reviewingModel: { name: 'GPT-6', evidence: 'agent-attested' as const },
        generatingModel: { name: 'GPT-5.6', evidence: 'repository-metadata' as const },
        codeOrigin: 'mixed' as const,
    };
    const checked = {
        signalId: ordinaryId,
        checkStatus: 'checked' as const,
        finding: 'not-found' as const,
        userVerdict: 'skipped' as const,
        agentSuggestedVerdict: 'not-applicable' as const,
        fixStatus: 'skipped' as const,
        signalFeedback: 'ok' as const,
        modelProvenance,
    };
    const input = { requestId: issued.requestId, checks: [checked], projectContext: context };
    assert.equal((await saveReport(input, owner)).isReported, true);
    const [stored] = await db
        .select()
        .from(ReviewChecks_Table)
        .where(eq(ReviewChecks_Table.signalDeliveryId, issued.requestId));
    assert.deepEqual(stored?.modelProvenance, modelProvenance);
    assert.equal((await saveReport(input, owner)).isReported, true, 'exact retry is safe');
    await assert.rejects(
        saveReport(
            {
                ...input,
                checks: [
                    {
                        ...checked,
                        modelProvenance: {
                            ...modelProvenance,
                            reviewingModel: { name: 'GPT-5.6', evidence: 'agent-attested' as const },
                        },
                    },
                ],
            },
            owner,
        ),
        isWarning('REPORT_CONFLICT'),
    );
});

test('withheld warning and deliberate accept retain provenance; replay includes the original safe field paths', async () => {
    const owner = users[8]!;
    const issued = await deliverSignals(
        {
            signalId: ordinaryId,
            idempotencyKey: randomUUID(),
            size: 1,
        },
        owner,
        false,
    );
    const modelProvenance = {
        reviewingModel: { name: 'GPT-6', evidence: 'agent-attested' as const },
        codeOrigin: 'ai' as const,
    };
    const check = {
        signalId: ordinaryId,
        checkStatus: 'checked' as const,
        finding: 'suspected' as const,
        userVerdict: 'withheld' as const,
        agentSuggestedVerdict: 'confirmed' as const,
        fixStatus: 'withheld' as const,
        signalFeedback: 'ok' as const,
        modelProvenance,
    };
    const originalKey = randomUUID();
    const input = {
        requestId: issued.requestId,
        idempotencyKey: originalKey,
        checks: [check],
        projectContext: undisclosed,
    };
    const warnedPaths = [
        'checks[' + ordinaryId + '].fixStatus',
        'checks[' + ordinaryId + '].userVerdict',
        'projectContext.languages',
    ].sort();
    for (let i = 0; i < 2; i++) {
        await assert.rejects(saveReport(input, owner), (error: unknown) => {
            assert.ok(error instanceof McpHttpError);
            assert.equal(error.code, 'WITHHELD_WARNING');
            const details = error.details as { fieldPaths?: string[] };
            assert.deepEqual(details.fieldPaths, warnedPaths);
            return true;
        });
    }
    const [before] = await db
        .select()
        .from(ReviewChecks_Table)
        .where(eq(ReviewChecks_Table.signalDeliveryId, issued.requestId));
    assert.equal(before?.modelProvenance, null, 'warning alone never writes provenance');
    const deliberateKey = randomUUID();
    const accepted = await saveReport({ ...input, idempotencyKey: deliberateKey }, owner);
    assert.equal(accepted.isReported, true);
    const [stored] = await db
        .select()
        .from(ReviewChecks_Table)
        .where(eq(ReviewChecks_Table.signalDeliveryId, issued.requestId));
    assert.deepEqual(stored?.modelProvenance, modelProvenance);
    assert.equal(stored?.agentSuggestedVerdict, 'withheld', 'owner non-disclosure masks incoming agent opinions');
    await assert.rejects(saveReport(input, owner), (error: unknown) => {
        assert.ok(error instanceof McpHttpError);
        assert.equal(error.code, 'WITHHELD_WARNING');
        assert.deepEqual((error.details as { fieldPaths?: string[] }).fieldPaths, warnedPaths);
        return true;
    });
    assert.equal((await saveReport({ ...input, idempotencyKey: deliberateKey }, owner)).isReported, true);
    const maskedAlternative = {
        ...input,
        idempotencyKey: deliberateKey,
        checks: [{ ...check, agentSuggestedVerdict: 'false-positive' as const }],
    };
    assert.equal(
        (await saveReport(maskedAlternative, owner)).isReported,
        true,
        'masked proposals must share the same idempotent report snapshot',
    );
    await assert.rejects(
        saveReport(
            {
                ...input,
                idempotencyKey: randomUUID(),
                checks: [{ ...check, modelProvenance: { ...modelProvenance, codeOrigin: 'mixed' as const } }],
            },
            owner,
        ),
        isWarning('REPORT_CONFLICT'),
    );
});

test('context-only warning replays original field path before and after acceptance', async () => {
    const owner = users[5]!;
    // The earlier cancelled session on this account is irrelevant: standalone
    // delivery has its own immutable report and owner-scoped warning identity.
    const issued = await deliverSignals(
        {
            signalId: ordinaryId,
            idempotencyKey: randomUUID(),
            size: 1,
        },
        owner,
        false,
    );
    const key = randomUUID();
    const input = { requestId: issued.requestId, idempotencyKey: key, checks: [], projectContext: undisclosed };
    for (let i = 0; i < 2; i++) {
        await assert.rejects(saveReport(input, owner), (error: unknown) => {
            assert.ok(error instanceof McpHttpError);
            assert.equal(error.code, 'WITHHELD_WARNING');
            assert.deepEqual((error.details as { fieldPaths?: string[] }).fieldPaths, ['projectContext.languages']);
            return true;
        });
    }
    await saveReport({ ...input, idempotencyKey: randomUUID() }, owner);
    await assert.rejects(saveReport(input, owner), (error: unknown) => {
        assert.ok(error instanceof McpHttpError);
        assert.deepEqual((error.details as { fieldPaths?: string[] }).fieldPaths, ['projectContext.languages']);
        return true;
    });
});

test('agent-only withheld requires warning, deliberate acceptance and one 24-hour contribution restriction', async () => {
    const [owner] = await db
        .insert(Users_Table)
        .values({ authIssuer: 'agent-only-withheld-test', authSubject: randomUUID() })
        .returning({ id: Users_Table.id });
    assert.ok(owner);
    users.push(owner.id); // Include this scenario in the shared post-suite FK cleanup.
    const delivery = await deliverSignals({ signalId: ordinaryId, idempotencyKey: randomUUID() }, owner.id, false);
    const check = {
        signalId: ordinaryId,
        checkStatus: 'checked' as const,
        finding: 'suspected' as const,
        userVerdict: 'confirmed' as const,
        agentSuggestedVerdict: 'withheld' as const,
        fixStatus: 'deferred' as const,
        signalFeedback: 'ok' as const,
    };
    const input = { requestId: delivery.requestId, checks: [check], projectContext: context };
    const warningKey = randomUUID();
    await assert.rejects(saveReport({ ...input, idempotencyKey: warningKey }, owner.id), (error: unknown) => {
        assert.ok(error instanceof McpHttpError);
        assert.equal(error.code, 'WITHHELD_WARNING');
        assert.deepEqual((error.details as { fieldPaths: string[] }).fieldPaths, [
            'checks[' + ordinaryId + '].agentSuggestedVerdict',
        ]);
        return true;
    });
    const [before] = await db
        .select({ status: ReviewChecks_Table.checkStatus })
        .from(ReviewChecks_Table)
        .where(eq(ReviewChecks_Table.signalDeliveryId, delivery.requestId));
    assert.equal(before?.status, 'served');
    assert.equal(
        (
            await db
                .select()
                .from(ContributionRestrictions_Table)
                .where(eq(ContributionRestrictions_Table.userId, owner.id))
        ).length,
        0,
    );

    const acceptedKey = randomUUID();
    const accepted = await saveReport({ ...input, idempotencyKey: acceptedKey }, owner.id);
    assert.equal(accepted.isReported, true);
    const [restriction] = await db
        .select()
        .from(ContributionRestrictions_Table)
        .where(eq(ContributionRestrictions_Table.userId, owner.id));
    assert.ok(restriction?.expiresAt.getTime() > Date.now());
    const [persisted] = await db
        .select({ agent: ReviewChecks_Table.agentSuggestedVerdict, verdict: ReviewChecks_Table.userVerdict })
        .from(ReviewChecks_Table)
        .where(eq(ReviewChecks_Table.signalDeliveryId, delivery.requestId));
    assert.deepEqual(persisted, { agent: 'withheld', verdict: 'confirmed' });
    assert.equal((await saveReport({ ...input, idempotencyKey: acceptedKey }, owner.id)).isReported, true);
    const [retried] = await db
        .select()
        .from(ContributionRestrictions_Table)
        .where(eq(ContributionRestrictions_Table.userId, owner.id));
    assert.equal(retried?.expiresAt.getTime(), restriction.expiresAt.getTime());
});
