import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import { eq } from 'drizzle-orm';
import {
    ContributionRestrictions_Table,
    ReviewChecks_Table,
    ReviewSessions_Table,
    SignalDeliveries_Table,
    Signals_Table,
    Users_Table,
} from '@iron-bro/db/restricted';
import { closeDatabaseConnection, db } from '../../lib/postgres.js';
import { createFrozenReviewSelection, issueFrozenReviewBatch } from './frozenReviewSelection.service.js';
import { closeReviewSession } from './reviewSession.service.js';
import { saveReport } from './mcp.service.js';
import { McpHttpError } from './mcp.errors.js';

if (!process.env.DATABASE_URL) throw new Error('Lifecycle integration tests require disposable DATABASE_URL');

const users: string[] = [];
let ordinaryId: string;
let protectedId: string;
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
    fixStatus: 'withheld' as const,
    signalFeedback,
});
const skipped = (signalId: string) => ({
    signalId,
    checkStatus: 'skipped' as const,
    finding: 'skipped' as const,
    userVerdict: 'skipped' as const,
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
            Array.from({ length: 6 }, () => ({
                authIssuer: 'lifecycle-acceptance',
                authSubject: randomUUID(),
            })),
        )
        .returning({ id: Users_Table.id });
    users.push(...owners.map((x) => x.id));
    const suffix = randomUUID().replaceAll('-', '');
    const entries = await db
        .insert(Signals_Table)
        .values([
            {
                slug: 'lifecycle-ordinary-' + suffix,
                name: 'Ordinary lifecycle fixture',
                summary: 'Ordinary check',
                source: 'human',
                category: 'CDQ',
                areas: ['backend'],
                problem: 'A test problem',
                consequences: 'A test consequence',
                detection: 'A test detection',
                remediation: 'A test remediation',
                exceptions: 'A test exception',
                reporter: null,
            },
            {
                slug: 'lifecycle-security-' + suffix,
                name: 'Protected security fixture',
                summary: 'Security check',
                source: 'human',
                category: 'SEC',
                areas: ['backend'],
                problem: 'A security problem',
                consequences: 'A security consequence',
                detection: 'A security detection',
                remediation: 'A security remediation',
                exceptions: 'A security exception',
                reporter: null,
            },
        ])
        .returning({ id: Signals_Table.id });
    ordinaryId = entries[0]!.id;
    protectedId = entries[1]!.id;
});

after(async () => closeDatabaseConnection());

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
    const { receipt } = await issue(owner, ordinaryId);
    const key = randomUUID();
    await assert.rejects(
        saveReport(
            {
                requestId: receipt.requestId,
                idempotencyKey: key,
                checks: [],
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
                checks: [],
                projectContext: undisclosed,
            },
            owner,
        ),
        isWarning('WITHHELD_WARNING'),
    );
});

test('server catalog security withheld result is exempt, but independent context withheld is not', async () => {
    const owner = users[2]!;
    const { receipt } = await issue(owner, protectedId);
    const key = randomUUID();
    await assert.rejects(
        saveReport(
            {
                requestId: receipt.requestId,
                idempotencyKey: key,
                checks: [withheld(protectedId)],
                projectContext: undisclosed,
            },
            owner,
        ),
        isWarning('WITHHELD_WARNING'),
    );
    const [served] = await db
        .select()
        .from(ReviewChecks_Table)
        .where(eq(ReviewChecks_Table.signalDeliveryId, receipt.requestId));
    assert.equal(served?.checkStatus, 'withheld'); // Exempt check independently persisted.
    const completed = await saveReport(
        {
            requestId: receipt.requestId,
            idempotencyKey: randomUUID(),
            checks: [withheld(protectedId)],
            projectContext: undisclosed,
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
