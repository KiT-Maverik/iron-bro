import { reviewStatisticParameters } from '@iron-bro/db/safe';
import type { signalStatisticParameters } from '@iron-bro/db/safe';
import type { ReviewCheck_Select } from '@iron-bro/db/safe';

export type ReportedCheck = Pick<
    ReviewCheck_Select,
    'signalId' | 'checkStatus' | 'finding' | 'userVerdict' | 'fixStatus' | 'userNote'
> & {
    /** Optional in MCP reports, nullable in persisted DB checks. */
    signalFeedback?: ReviewCheck_Select['signalFeedback'];
};

export type StatisticIncrement = {
    signalId: string;
    parameter: (typeof signalStatisticParameters)[number];
    value: string;
    count: number;
};

/**
 * Count only first-time submissions. The service must filter out already reported
 * checks and serialize reports by locking the owning session before invoking this.
 * Never expose raw notes or project metadata in the aggregate key.
 */
export const collectStatisticIncrements = (checks: ReadonlyArray<ReportedCheck>): StatisticIncrement[] => {
    const buckets = new Map<string, StatisticIncrement>();
    for (const check of checks) {
        if (check.checkStatus === 'served') continue;
        for (const parameter of reviewStatisticParameters) {
            const raw = check[parameter];
            if (raw == null) continue; // Optional feedback and historical rows may be absent.
            const value = parameter === 'userNote' && raw !== 'skipped' && raw !== 'withheld' ? 'provided' : raw;
            const key = JSON.stringify([check.signalId, parameter, value]);
            const previous = buckets.get(key);
            buckets.set(key, { signalId: check.signalId, parameter, value, count: (previous?.count ?? 0) + 1 });
        }
    }
    return [...buckets.values()];
};

// Service calls this after ownership and issued-signal checks. Once a check is
// reported, even an altered retry payload must be ignored.
export const selectUnreportedChecks = <T extends { signalId: string }>(
    submitted: ReadonlyArray<T>,
    issued: ReadonlyMap<string, { checkStatus: string }>,
): T[] => submitted.filter((check) => issued.get(check.signalId)?.checkStatus === 'served');

// A signal is served at the time of issuance, regardless of subsequent reporting.
export const collectDeliveryIncrements = (signalIds: ReadonlyArray<string>): StatisticIncrement[] => {
    const totals = new Map<string, number>();
    for (const id of signalIds) totals.set(id, (totals.get(id) ?? 0) + 1);
    return [...totals].map(([signalId, count]) => ({ signalId, parameter: 'delivery', value: 'served', count }));
};
