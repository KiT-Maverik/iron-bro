import { reviewStatisticParameters } from '@art/db/safe';
import type { ReviewCheck_Select } from '@art/db/safe';

export type ReportedCheck = Pick<ReviewCheck_Select,
  'signalId' | 'checkStatus' | 'finding' | 'userVerdict' | 'fixStatus' | 'userNote'>;

export type StatisticDelta = {
  signalId: string;
  parameter: (typeof reviewStatisticParameters)[number];
  value: string;
  count: number;
};

/**
 * Compile only bounded categorical outcomes into per-signal counters.
 * Free-form notes, company names and project identities must never become dimensions.
 * 'served' is a pending check, not a submitted report.
 */
const entries = (check: ReportedCheck): StatisticDelta[] => {
  if (check.checkStatus === 'served') return [];
  const result: StatisticDelta[] = [];
  for (const parameter of reviewStatisticParameters) {
    const raw = check[parameter];
    if (raw === null) continue; // Legacy rows may have omitted detail values.
    const value = parameter === 'userNote' && raw !== 'skipped' && raw !== 'withheld'
      ? 'provided' : raw;
    result.push({signalId: check.signalId, parameter, value, count: 1});
  }
  return result;
};

/** Produce one UPSERT value per composite key, even when many checks share a signal. */
export const collectStatisticDeltas = (
  changes: ReadonlyArray<{before: ReportedCheck; after: ReportedCheck}>,
): StatisticDelta[] => {
  const aggregated = new Map<string, StatisticDelta>();
  for (const {before, after} of changes) {
    for (const [snapshot, sign] of [[before, -1], [after, 1]] as const) {
      for (const entry of entries(snapshot)) {
        const key = JSON.stringify([entry.signalId, entry.parameter, entry.value]);
        const prior = aggregated.get(key);
        aggregated.set(key, {...entry, count: (prior?.count ?? 0) + sign});
      }
    }
  }
  return [...aggregated.values()].filter(entry => entry.count !== 0);
};
