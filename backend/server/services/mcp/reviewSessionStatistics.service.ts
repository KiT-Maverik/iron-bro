import { count, eq, sql } from 'drizzle-orm';
import { ReviewChecks_Table, ReviewSessionStatistics_Table, SignalDeliveries_Table } from '@iron-bro/db/restricted';
import type { ReviewSessionStatistic_Insert } from '@iron-bro/db/safe';
import type { db } from '../../lib/postgres.js';

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
type Bucket = { parameter: ReviewSessionStatistic_Insert['parameter']; value: string; count: number };
type Reported = {
    checkStatus: string;
    finding: string | null;
    userVerdict: string | null;
    fixStatus: string | null;
    userNote: string | null;
    signalFeedback?: string | null;
    humanValidation?: string | null;
};
const aggregate = (rows: ReadonlyArray<Bucket>): Bucket[] => {
    const result = new Map<string, Bucket>();
    for (const row of rows) {
        const key = JSON.stringify([row.parameter, row.value]);
        const prior = result.get(key);
        result.set(key, { ...row, count: (prior?.count ?? 0) + row.count });
    }
    return [...result.values()];
};

/** Only actually checked outcomes contribute finding/verdict counters. */
export function collectReportedReviewBuckets(reported: ReadonlyArray<Reported>): Bucket[] {
    const result: Bucket[] = [];
    for (const item of reported) {
        if (item.checkStatus === 'served') continue;
        result.push({ parameter: 'checkStatus', value: item.checkStatus, count: 1 });
        if (item.checkStatus === 'checked') {
            for (const parameter of ['finding', 'userVerdict', 'fixStatus', 'humanValidation'] as const) {
                const value = item[parameter];
                if (value != null) result.push({ parameter, value, count: 1 });
            }
            if (item.userNote != null)
                result.push({
                    parameter: 'userNote',
                    value: item.userNote === 'skipped' || item.userNote === 'withheld' ? item.userNote : 'provided',
                    count: 1,
                });
        }
        if (item.signalFeedback != null)
            result.push({ parameter: 'signalFeedback', value: item.signalFeedback, count: 1 });
    }
    return aggregate(result);
}

async function upsert(executor: Tx, reviewId: string, rows: ReadonlyArray<Bucket>) {
    if (!rows.length) return;
    await executor
        .insert(ReviewSessionStatistics_Table)
        .values(rows.map((row) => ({ reviewSessionId: reviewId, ...row })))
        .onConflictDoUpdate({
            target: [
                ReviewSessionStatistics_Table.reviewSessionId,
                ReviewSessionStatistics_Table.parameter,
                ReviewSessionStatistics_Table.value,
            ],
            set: { count: sql`${ReviewSessionStatistics_Table.count} + excluded.count` },
        });
}

/**
 * Called after delivery/check rows were inserted under the logical review lock.
 * Exact distinct count is recomputed on issuance, never inferred from issued checks.
 * Standalone deliveries MUST NOT call this function.
 */
export async function recordReviewIssuance(tx: Tx, reviewId: string, signalIds: readonly string[]) {
    await upsert(tx, reviewId, [
        { parameter: 'delivery', value: 'issued', count: 1 },
        { parameter: 'checkStatus', value: 'served', count: signalIds.length },
    ]);
    const [distinct] = await tx
        .select({
            total: sql<number>`count(DISTINCT ${ReviewChecks_Table.signalId})::integer`,
        })
        .from(ReviewChecks_Table)
        .innerJoin(SignalDeliveries_Table, eq(ReviewChecks_Table.signalDeliveryId, SignalDeliveries_Table.id))
        .where(eq(SignalDeliveries_Table.reviewSessionId, reviewId));
    await tx
        .insert(ReviewSessionStatistics_Table)
        .values({
            reviewSessionId: reviewId,
            parameter: 'uniqueSignals',
            value: 'issued',
            count: distinct?.total ?? 0,
        })
        .onConflictDoUpdate({
            target: [
                ReviewSessionStatistics_Table.reviewSessionId,
                ReviewSessionStatistics_Table.parameter,
                ReviewSessionStatistics_Table.value,
            ],
            set: { count: distinct?.total ?? 0 },
        });
}

/**
 * First-write-wins updates only. Caller locks logical review and delivery and has
 * already written exactly the checks in 'reported'. A retry has an empty delta.
 */
export async function recordReviewReport(tx: Tx, reviewId: string, reported: ReadonlyArray<Reported>) {
    if (!reported.length) return;
    const [decremented] = await tx
        .update(ReviewSessionStatistics_Table)
        .set({ count: sql`${ReviewSessionStatistics_Table.count} - ${reported.length}` })
        .where(
            sql`${ReviewSessionStatistics_Table.reviewSessionId} = ${reviewId}::uuid
            AND ${ReviewSessionStatistics_Table.parameter} = 'checkStatus'
            AND ${ReviewSessionStatistics_Table.value} = 'served'
            AND ${ReviewSessionStatistics_Table.count} >= ${reported.length}`,
        )
        .returning({ count: ReviewSessionStatistics_Table.count });
    if (!decremented) throw new Error('Review aggregate invariant violated: served checks underflow');
    await upsert(tx, reviewId, collectReportedReviewBuckets(reported));
}

/** Trusted recovery/test routine: rebuild aggregate solely from canonical delivery/check rows.
 * Caller must lock the review session row first; never expose this as a public endpoint.
 */
export async function rebuildReviewSessionStatistics(tx: Tx, reviewId: string) {
    const [deliveryTotal] = await tx
        .select({ total: count() })
        .from(SignalDeliveries_Table)
        .where(eq(SignalDeliveries_Table.reviewSessionId, reviewId));
    const checks = await tx
        .select({
            signalId: ReviewChecks_Table.signalId,
            checkStatus: ReviewChecks_Table.checkStatus,
            finding: ReviewChecks_Table.finding,
            userVerdict: ReviewChecks_Table.userVerdict,
            fixStatus: ReviewChecks_Table.fixStatus,
            userNote: ReviewChecks_Table.userNote,
            signalFeedback: ReviewChecks_Table.signalFeedback,
            humanValidation: ReviewChecks_Table.humanValidation,
        })
        .from(ReviewChecks_Table)
        .innerJoin(SignalDeliveries_Table, eq(ReviewChecks_Table.signalDeliveryId, SignalDeliveries_Table.id))
        .where(eq(SignalDeliveries_Table.reviewSessionId, reviewId));
    const served = checks.filter((item) => item.checkStatus === 'served');
    const reported = checks.filter((item) => item.checkStatus !== 'served');
    const rows = aggregate([
        { parameter: 'delivery', value: 'issued', count: deliveryTotal?.total ?? 0 },
        { parameter: 'uniqueSignals', value: 'issued', count: new Set(checks.map((item) => item.signalId)).size },
        { parameter: 'checkStatus', value: 'served', count: served.length },
        ...collectReportedReviewBuckets(reported),
    ]).filter((row) => row.count > 0);
    await tx.delete(ReviewSessionStatistics_Table).where(eq(ReviewSessionStatistics_Table.reviewSessionId, reviewId));
    if (rows.length)
        await tx
            .insert(ReviewSessionStatistics_Table)
            .values(rows.map((row) => ({ reviewSessionId: reviewId, ...row })));
    return rows;
}
