import { count, eq, sql } from 'drizzle-orm';
import {
    ReviewChecks_Table,
    SignalDeliveries_Table,
    SignalSetStatistics_Table,
    SignalSets_Table,
} from '@iron-bro/db/restricted';
import type { GetSignalSetAnalytics_Output } from '@iron-bro/contracts/api';
import { db } from '../../lib/postgres.js';

const MIN_PUBLIC_CHECKS = 10;
const MIN_PUBLIC_BUCKET = 5;
const MIN_DECIDED_FOR_RATE = 20;

/** Review outcomes are attributed only to deliveries explicitly issued with this setId. */
export async function getSignalSetAnalytics(setId: string): Promise<GetSignalSetAnalytics_Output | null> {
    const [set] = await db
        .select({ id: SignalSets_Table.id })
        .from(SignalSets_Table)
        .where(eq(SignalSets_Table.id, setId))
        .limit(1);
    if (!set) return null;

    const [pageCounter] = await db
        .select({ count: SignalSetStatistics_Table.deliveryCount })
        .from(SignalSetStatistics_Table)
        .where(eq(SignalSetStatistics_Table.setId, setId))
        .limit(1);
    const [aggregate] = await db
        .select({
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
        .innerJoin(ReviewChecks_Table, eq(ReviewChecks_Table.signalDeliveryId, SignalDeliveries_Table.id))
        .where(eq(SignalDeliveries_Table.signalSetId, setId));
    const total = aggregate ?? {
        issuedChecks: 0,
        checked: 0,
        suspected: 0,
        confirmed: 0,
        falsePositive: 0,
        decided: 0,
    };
    const available = total.issuedChecks >= MIN_PUBLIC_CHECKS;
    const expose = (count: number) => (available && count >= MIN_PUBLIC_BUCKET ? count : null);
    const rate =
        available &&
        total.decided >= MIN_DECIDED_FOR_RATE &&
        total.confirmed >= MIN_PUBLIC_BUCKET &&
        total.decided - total.confirmed >= MIN_PUBLIC_BUCKET
            ? Math.round((20 * total.confirmed) / total.decided) / 20
            : null;

    return ({
        setId,
        available,
        setPageRequests: (pageCounter?.count ?? 0) >= MIN_PUBLIC_CHECKS ? (pageCounter?.count ?? 0) : null,
        issuedChecks: available ? total.issuedChecks : null,
        checked: expose(total.checked),
        suspected: expose(total.suspected),
        confirmed: expose(total.confirmed),
        falsePositive: expose(total.falsePositive),
        confirmationRate: rate,
    } satisfies GetSignalSetAnalytics_Output);
}
