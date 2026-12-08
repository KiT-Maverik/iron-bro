import { count, countDistinct, eq, sql } from 'drizzle-orm';
import {
    ReviewChecks_Table,
    SignalDeliveries_Table,
    SignalSetMembers_Table,
    SignalStatistics_Table,
    SignalSets_Table,
} from '@iron-bro/db/restricted';
import type { SignalDatabase } from '@iron-bro/db/restricted';
import type { PerformanceScores, SignalSetStatistics } from '@iron-bro/contracts/api';
import {
    MIN_PUBLIC_STATISTICS_BUCKET_COUNT,
    MIN_PUBLIC_STATISTICS_DELIVERIES,
    MIN_PUBLIC_STATISTICS_VERDICTS_FOR_RATE,
} from '../../constants/statistics.constants.js';
import { db } from '../../lib/postgres.js';
import { organizeSignalStatistics } from '../signals/signalStatistics.projection.js';

/** Count distinct MCP issuances for this set, not catalog page requests or member checks. */
export async function getPublicSignalSetStatistics(
    setId: string,
    database: SignalDatabase = db,
    setScores?: PerformanceScores,
): Promise<SignalSetStatistics | null> {
    const [aggregate] = await database
        .select({
            deliveries: countDistinct(SignalDeliveries_Table.id),
            issuedChecks: count(ReviewChecks_Table.id),
            checked: sql<number>`count(*) filter (where ${ReviewChecks_Table.checkStatus} = 'checked')`.mapWith(Number),
            suspected: sql<number>`count(*) filter (where ${ReviewChecks_Table.finding} = 'suspected')`.mapWith(Number),
            confirmed: sql<number>`count(*) filter (where ${ReviewChecks_Table.userVerdict} = 'confirmed')`.mapWith(
                Number,
            ),
            falsePositive:
                sql<number>`count(*) filter (where ${ReviewChecks_Table.userVerdict} = 'false-positive')`.mapWith(
                    Number,
                ),
            decided: sql<number>`count(*) filter (where ${ReviewChecks_Table.userVerdict}
                in ('confirmed','false-positive','irrelevant','trivial','spam'))`.mapWith(Number),
        })
        .from(SignalDeliveries_Table)
        .leftJoin(ReviewChecks_Table, eq(ReviewChecks_Table.signalDeliveryId, SignalDeliveries_Table.id))
        .where(eq(SignalDeliveries_Table.signalSetId, setId));

    const totals = aggregate ?? {
        deliveries: 0,
        issuedChecks: 0,
        checked: 0,
        suspected: 0,
        confirmed: 0,
        falsePositive: 0,
        decided: 0,
    };
    if (totals.deliveries < MIN_PUBLIC_STATISTICS_DELIVERIES) return null;

    // Scores are materialized at reporting/import time; do not recalculate here.
    const scores =
        setScores ??
        (
            await database
                .select({
                    weight: SignalSets_Table.weight,
                    rating: SignalSets_Table.rating,
                    performanceScore: SignalSets_Table.performanceScore,
                    consensusScore: SignalSets_Table.consensusScore,
                })
                .from(SignalSets_Table)
                .where(eq(SignalSets_Table.id, setId))
                .limit(1)
        )[0];
    if (!scores) throw new Error('Signal set scores not found');

    // Aggregate each member signal's lifetime buckets, including deliveries outside
    // this set. Join on membership once so each signal contributes at most once.
    const memberRows = await database
        .select({
            parameter: SignalStatistics_Table.parameter,
            value: SignalStatistics_Table.value,
            count: sql<number>`sum(${SignalStatistics_Table.count})`.mapWith(Number),
        })
        .from(SignalSetMembers_Table)
        .innerJoin(SignalStatistics_Table, eq(SignalStatistics_Table.signalId, SignalSetMembers_Table.signalId))
        .where(eq(SignalSetMembers_Table.setId, setId))
        .groupBy(SignalStatistics_Table.parameter, SignalStatistics_Table.value);

    // Suppress only after aggregation; an omitted bucket must not render as zero.
    const memberPerformance = organizeSignalStatistics({
        buckets: memberRows.filter((row) => row.count >= MIN_PUBLIC_STATISTICS_BUCKET_COUNT),
    });
    if (memberPerformance === null) throw new Error('Expected aggregate member performance');

    const expose = (value: number) => (value >= MIN_PUBLIC_STATISTICS_BUCKET_COUNT ? value : null);
    const confirmationRate =
        totals.decided >= MIN_PUBLIC_STATISTICS_VERDICTS_FOR_RATE &&
        totals.confirmed >= MIN_PUBLIC_STATISTICS_BUCKET_COUNT &&
        totals.decided - totals.confirmed >= MIN_PUBLIC_STATISTICS_BUCKET_COUNT
            ? Math.round((20 * totals.confirmed) / totals.decided) / 20
            : null;

    return {
        setDeliveries: totals.deliveries,
        memberPerformance,
        scores,
        issuedChecks: totals.issuedChecks,
        checked: expose(totals.checked),
        suspected: expose(totals.suspected),
        confirmed: expose(totals.confirmed),
        falsePositive: expose(totals.falsePositive),
        confirmationRate,
    } satisfies SignalSetStatistics;
}
