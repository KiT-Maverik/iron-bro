import { reportedVerdictAgreement, reviewStatisticParameters } from '@iron-bro/db/safe';
import { isDeepStrictEqual } from 'node:util';
import type { signalStatisticParameters } from '@iron-bro/db/safe';
import type { ReviewCheck_Select } from '@iron-bro/db/safe';

export type ReportedCheck = Pick<
    ReviewCheck_Select,
    'signalId' | 'checkStatus' | 'finding' | 'userVerdict' | 'fixStatus' | 'userNote'
> & {
    /** Historical reported rows may have NULL feedback; new reports require a value. */
    signalFeedback?: ReviewCheck_Select['signalFeedback'];
    agentProposition?: ReviewCheck_Select['agentProposition'];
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
            const raw = parameter === 'verdictAgreement' ? reportedVerdictAgreement(check) : check[parameter];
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
// reported, a repeated check is never re-counted. The service separately rejects
// altered retries with REPORT_CONFLICT rather than silently discarding them.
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

/** Compare immutable report snapshots. Old rows with NULL feedback remain immutable:
 * an attempt to replace such history with a new rating is a conflict, not a backfill.
 */
type PriorAnswer = Pick<
    ReviewCheck_Select,
    | 'checkStatus'
    | 'finding'
    | 'userVerdict'
    | 'fixStatus'
    | 'userNote'
    | 'signalFeedback'
    | 'signalFeedbackNote'
> & {
    modelProvenance?: ReviewCheck_Select['modelProvenance'];
    agentProposition?: ReviewCheck_Select['agentProposition'];
};

export function matchesReportedAnswer(previous: PriorAnswer, submitted: PriorAnswer): boolean {
    return (
        previous.checkStatus === submitted.checkStatus &&
        previous.finding === submitted.finding &&
        previous.userVerdict === submitted.userVerdict &&
        (previous.agentProposition ?? null) === (submitted.agentProposition ?? null) &&
        previous.fixStatus === submitted.fixStatus &&
        previous.userNote === submitted.userNote &&
        previous.signalFeedback === submitted.signalFeedback &&
        previous.signalFeedbackNote === submitted.signalFeedbackNote &&
        isDeepStrictEqual(previous.modelProvenance ?? null, submitted.modelProvenance ?? null)
    );
}

/** Technology facets are unordered lists; retries may reorder the same disclosed values. */
export function matchesReportFacet(
    previous: string | readonly string[],
    submitted: string | readonly string[],
): boolean {
    if (typeof previous === 'string' || typeof submitted === 'string') return previous === submitted;
    if (previous.length !== submitted.length) return false;
    const sortedPrevious = [...previous].sort();
    const sortedSubmitted = [...submitted].sort();
    return sortedPrevious.every((value, index) => value === sortedSubmitted[index]);
}
