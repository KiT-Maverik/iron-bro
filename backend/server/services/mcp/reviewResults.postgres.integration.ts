import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { before, after, test } from 'node:test';
import { eq, inArray } from 'drizzle-orm';
import {
    ReviewChecks_Table,
    ReviewSessions_Table,
    ReviewSessionStatistics_Table,
    SignalDeliveries_Table,
    SignalDeliveryOwnerKeys_Table,
    SignalRevisions_Table,
    Signals_Table,
    Users_Table,
} from '@iron-bro/db/restricted';
import { readPortableReview } from '@iron-bro/contracts/api';
import { db, closeDatabaseConnection } from '../../lib/postgres.js';
import { McpHttpError } from './mcp.errors.js';
import { rebuildReviewSessionStatistics } from './reviewSessionStatistics.service.js';
import { getReviewSessionResults, exportClosedReviewJson } from './reviewResults.service.js';

if (!process.env.DATABASE_URL) throw new Error('Postgres integration tests require DATABASE_URL');

let ownerId: string;
let otherId: string;
let closedId: string;
let openId: string;
let completedId: string;
let signalId: string;
let issuedRevisionId: string;
let oversizedSignalIds: string[] = [];

before(async () => {
    const owners = await db
        .insert(Users_Table)
        .values([
            { authIssuer: 'review-export-postgres', authSubject: randomUUID() },
            { authIssuer: 'review-export-postgres', authSubject: randomUUID() },
        ])
        .returning({ id: Users_Table.id });
    [ownerId, otherId] = owners.map((row) => row.id);

    const [signal] = await db
        .insert(Signals_Table)
        .values({
            slug: 'review-export-' + randomUUID(),
            name: 'Offline export test',
            summary: 'Revision provenance export fixture',
            source: 'human',
            category: 'EFC',
            areas: ['backend'],
            languages: ['typescript'],
            problem: 'Fixture problem',
            consequences: 'Fixture consequences',
            detection: 'Fixture detection',
            recommendations: 'Fixture recommendation',
            exceptions: 'Fixture exceptions',
        })
        .returning({ id: Signals_Table.id });
    signalId = signal!.id;
    const [revision] = await db
        .select({ id: SignalRevisions_Table.id })
        .from(SignalRevisions_Table)
        .where(eq(SignalRevisions_Table.signalId, signalId))
        .limit(1);
    assert.ok(revision, 'Published fixture must have an immutable revision');
    issuedRevisionId = revision.id;

    const [closed, open, completed] = await db
        .insert(ReviewSessions_Table)
        .values([
            { userId: ownerId, status: 'cancelled', visibility: 'private', selectionSnapshot: {} },
            { userId: ownerId, status: 'open', visibility: 'private', selectionSnapshot: {} },
            {
                userId: ownerId,
                status: 'completed',
                completedAt: new Date(),
                visibility: 'private',
                selectionSnapshot: {},
            },
        ])
        .returning({ id: ReviewSessions_Table.id });
    closedId = closed!.id;
    openId = open!.id;
    completedId = completed!.id;

    const now = new Date();
    // Deferred owner-key integrity guards require the delivery AND its derived
    // ledger entry in the SAME transaction, exactly like real issuance.
    await db.transaction(async (tx) => {
        const deliveries = await tx
            .insert(SignalDeliveries_Table)
            .values([
                {
                    reviewSessionId: closedId,
                    idempotencyKey: randomUUID(),
                    issuanceFingerprint: 'a'.repeat(64),
                    isReported: true,
                    reportedAt: now,
                    createdAt: new Date(now.getTime() - 3000),
                },
                {
                    reviewSessionId: closedId,
                    idempotencyKey: randomUUID(),
                    issuanceFingerprint: 'b'.repeat(64),
                    isReported: false,
                    createdAt: new Date(now.getTime() - 1000),
                },
            ])
            .returning({
                id: SignalDeliveries_Table.id,
                idempotencyKey: SignalDeliveries_Table.idempotencyKey,
            });
        await tx.insert(SignalDeliveryOwnerKeys_Table).values([
            {
                userId: ownerId,
                signalDeliveryId: deliveries[0]!.id,
                idempotencyKey: deliveries[0]!.idempotencyKey,
                isPendingFree: false,
            },
            {
                userId: ownerId,
                signalDeliveryId: deliveries[1]!.id,
                idempotencyKey: deliveries[1]!.idempotencyKey,
                isPendingFree: true,
            },
        ]);
        await tx.insert(ReviewChecks_Table).values([
            {
                signalDeliveryId: deliveries[0]!.id,
                signalId,
                signalRevisionId: issuedRevisionId,
                checkStatus: 'checked',
                finding: 'not-found',
                userVerdict: 'skipped',
                fixStatus: 'skipped',
                signalFeedback: 'ok',
                checkedAt: now,
                reportedAt: now,
            },
            {
                signalDeliveryId: deliveries[1]!.id,
                signalId,
                signalRevisionId: issuedRevisionId,
                checkStatus: 'served',
            },
        ]);
        await rebuildReviewSessionStatistics(tx, closedId);
    });
});
after(async () => {
    try {
        // Remove this test's catalog fixture before other integration tests.
        if (ownerId) await db.delete(ReviewSessions_Table).where(eq(ReviewSessions_Table.userId, ownerId));
        if (signalId) await db.delete(Signals_Table).where(eq(Signals_Table.id, signalId));
        if (oversizedSignalIds.length)
            await db.delete(Signals_Table).where(inArray(Signals_Table.id, oversizedSignalIds));
        if (ownerId && otherId) await db.delete(Users_Table).where(inArray(Users_Table.id, [ownerId, otherId]));
    } finally {
        await closeDatabaseConnection();
    }
});

test('closed owner reads deterministic pages and offline export without mutating review counters', async () => {
    const beforeStats = await db
        .select()
        .from(ReviewSessionStatistics_Table)
        .where(eq(ReviewSessionStatistics_Table.reviewSessionId, closedId));
    const first = await getReviewSessionResults({ reviewSessionId: closedId, page: 1, pageSize: 1 }, ownerId);
    assert.equal(first.total, 2);
    assert.equal(first.hasNextPage, true);
    assert.equal(first.checks[0]!.deliveryOrdinal, 0);
    assert.equal(first.checks[0]!.signalRevisionId, issuedRevisionId);
    assert.equal(first.checks[0]!.reportedOn, first.checks[0]!.servedOn);

    const second = await getReviewSessionResults({ reviewSessionId: closedId, page: 2, pageSize: 1 }, ownerId);
    assert.equal(second.hasNextPage, false);
    assert.equal(second.checks[0]!.checkStatus, 'served');
    assert.equal(second.checks[0]!.signalRevisionId, issuedRevisionId);
    assert.equal(second.checks[0]!.reportedOn, null);
    const exportFile = readPortableReview(JSON.parse(await exportClosedReviewJson(closedId, ownerId)));
    assert.equal(exportFile.review.status, 'cancelled');
    assert.equal(exportFile.review.issuedDeliveries, 2);
    assert.equal(exportFile.review.uniqueSignals, 1);
    assert.equal(exportFile.review.pending, 1);
    assert.equal(exportFile.review.checked, 1);
    assert.equal(exportFile.review.score, 100);
    assert.equal(exportFile.review.coverage, 0.5);
    assert.equal(exportFile.checks.length, 2);
    assert.deepEqual(
        await db
            .select()
            .from(ReviewSessionStatistics_Table)
            .where(eq(ReviewSessionStatistics_Table.reviewSessionId, closedId)),
        beforeStats,
    );
});

test('foreign/unknown sessions look identical; open review cannot be read/exported', async () => {
    const missing = (error: unknown) =>
        error instanceof McpHttpError && error.status === 404 && error.code === 'REVIEW_NOT_FOUND';
    const notClosed = (error: unknown) =>
        error instanceof McpHttpError && error.status === 409 && error.code === 'REVIEW_NOT_CLOSED';
    await assert.rejects(
        getReviewSessionResults({ reviewSessionId: closedId, page: 1, pageSize: 50 }, otherId),
        missing,
    );
    await assert.rejects(exportClosedReviewJson(closedId, otherId), missing);
    await assert.rejects(exportClosedReviewJson(randomUUID(), ownerId), missing);
    await assert.rejects(exportClosedReviewJson(openId, ownerId), notClosed);
    await assert.rejects(
        getReviewSessionResults({ reviewSessionId: openId, page: 1, pageSize: 50 }, ownerId),
        notClosed,
    );
});

test('completed empty review has null score and a valid finite offline format', async () => {
    const result = readPortableReview(JSON.parse(await exportClosedReviewJson(completedId, ownerId)));
    assert.equal(result.review.status, 'completed');
    assert.equal(result.review.score, null);
    assert.equal(result.review.issuedChecks, 0);
    assert.deepEqual(result.checks, []);
});

test('SQL pagination reads an oversized closed review without applying the complete-export cap', async () => {
    // 20,001 checks exceeds export's 20k limit. Reuse 50 signals across
    // 401 distinct deliveries to exercise real SQL paging rather than mock arrays.
    const extraSignals = await db
        .insert(Signals_Table)
        .values(
            Array.from({ length: 49 }, (_, i): typeof Signals_Table.$inferInsert => ({
                slug: 'review-pagination-' + i + '-' + randomUUID(),
                name: 'SQL pagination test ' + i,
                summary: 'Large completed review pagination regression',
                source: 'human',
                category: 'EFC',
                areas: ['backend'],
                languages: ['typescript'],
                problem: 'Large review fixture problem',
                consequences: 'Large review fixture consequences',
                detection: 'Large review fixture detection',
                recommendations: 'Large review fixture recommendation',
                exceptions: 'Large review fixture exceptions',
            })),
        )
        .returning({ id: Signals_Table.id });
    oversizedSignalIds = extraSignals.map((row) => row.id);
    const identifiers = [signalId, ...oversizedSignalIds];
    const publishedRevisions = await db
        .select({ signalId: SignalRevisions_Table.signalId, id: SignalRevisions_Table.id })
        .from(SignalRevisions_Table)
        .where(inArray(SignalRevisions_Table.signalId, identifiers));
    const revisionBySignal = new Map(publishedRevisions.map((row) => [row.signalId, row.id]));
    assert.equal(revisionBySignal.size, identifiers.length, 'Every issued signal must have a revision');
    const [largeReview] = await db
        .insert(ReviewSessions_Table)
        .values({ userId: ownerId, status: 'cancelled', visibility: 'private', selectionSnapshot: {} })
        .returning({ id: ReviewSessions_Table.id });
    const largeReviewId = largeReview!.id;
    await db.transaction(async (tx) => {
        const deliveries = await tx
            .insert(SignalDeliveries_Table)
            .values(
                Array.from({ length: 401 }, (_, i) => ({
                    reviewSessionId: largeReviewId,
                    idempotencyKey: randomUUID(),
                    issuanceFingerprint: i.toString(16).padStart(64, '0'),
                    isPremium: true,
                })),
            )
            .returning({
                id: SignalDeliveries_Table.id,
                idempotencyKey: SignalDeliveries_Table.idempotencyKey,
            });
        await tx.insert(SignalDeliveryOwnerKeys_Table).values(
            deliveries.map((delivery) => ({
                userId: ownerId,
                signalDeliveryId: delivery.id,
                idempotencyKey: delivery.idempotencyKey,
                isPendingFree: false,
            })),
        );
        const rows = deliveries.flatMap((delivery, i) =>
            (i === 400 ? identifiers.slice(0, 1) : identifiers).map((id) => ({
                signalDeliveryId: delivery.id,
                signalId: id,
                checkStatus: 'served' as const,
                signalRevisionId: revisionBySignal.get(id)!,
            })),
        );
        assert.equal(rows.length, 20001);
        for (let offset = 0; offset < rows.length; offset += 500) {
            await tx.insert(ReviewChecks_Table).values(rows.slice(offset, offset + 500));
        }
        await rebuildReviewSessionStatistics(tx, largeReviewId);
    });

    const before = await db
        .select()
        .from(ReviewSessionStatistics_Table)
        .where(eq(ReviewSessionStatistics_Table.reviewSessionId, largeReviewId));

    const first = await getReviewSessionResults({ reviewSessionId: largeReviewId, page: 1, pageSize: 1 }, ownerId);
    assert.equal(first.total, 20001);
    assert.equal(first.hasNextPage, true);
    assert.equal(first.checks.length, 1);
    assert.equal(first.checks[0]!.checkStatus, 'served');
    assert.equal(first.checks[0]!.deliveryOrdinal, 0);

    const last = await getReviewSessionResults({ reviewSessionId: largeReviewId, page: 101, pageSize: 200 }, ownerId);
    assert.equal(last.total, 20001);
    assert.equal(last.checks.length, 1);
    assert.equal(last.hasNextPage, false);
    assert.ok(last.checks[0]!.deliveryOrdinal >= 0);
    assert.ok(last.checks[0]!.deliveryOrdinal < 401);
    await assert.rejects(
        exportClosedReviewJson(largeReviewId, ownerId),
        (error: unknown) => error instanceof McpHttpError && error.status === 413 && error.code === 'REVIEW_TOO_LARGE',
    );
    assert.deepEqual(
        await db
            .select()
            .from(ReviewSessionStatistics_Table)
            .where(eq(ReviewSessionStatistics_Table.reviewSessionId, largeReviewId)),
        before,
        'read-only paginated calls and rejected export do not change statistics',
    );
});
