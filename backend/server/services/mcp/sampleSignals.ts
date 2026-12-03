import { createHash } from 'node:crypto';

export type SamplingMode = 'random' | 'balanced' | 'unexplored' | 'regression';
export type SampleCandidate = { id: string; category: string; areas: readonly string[] };
export type PriorSignalCheck = {
    signalId: string;
    checkStatus: string;
    finding: string | null;
    userVerdict: string | null;
    checkedAt: Date | null;
};
export type SamplingResult = {
    ids: string[];
    requestedMode: SamplingMode;
    effectiveMode: SamplingMode;
    seed: string;
    candidateCount: number;
    eligibleCount: number;
    excludedCount: number;
    fallbackReason: string | null;
};

/** SHA-256-backed pseudorandom ordering; no catalog ID ordering bias. */
const seededKey = (seed: string, id: string): string =>
    createHash('sha256')
        .update(JSON.stringify([seed, id]))
        .digest('hex');

export function sampleSignals(
    candidates: ReadonlyArray<SampleCandidate>,
    history: ReadonlyArray<PriorSignalCheck>,
    mode: SamplingMode,
    size: number,
    seed: string,
    alreadyIssued: ReadonlySet<string> = new Set(),
    fixedCategory = false,
): SamplingResult {
    const candidateCount = candidates.length;
    const eligible = (mode === 'regression' ? candidates : candidates.filter((c) => !alreadyIssued.has(c.id))).slice();
    const excludedCount = candidateCount - eligible.length;
    let effectiveMode: SamplingMode = mode;
    let fallbackReason: string | null = null;
    const randomized = (items: ReadonlyArray<SampleCandidate>, suffix = '') =>
        [...items].sort((a, b) => seededKey(seed + suffix, a.id).localeCompare(seededKey(seed + suffix, b.id)));
    let ranked: SampleCandidate[];

    if (mode === 'random') {
        ranked = randomized(eligible);
    } else if (mode === 'balanced') {
        const buckets = new Map<string, SampleCandidate[]>();
        for (const candidate of eligible) {
            // Multiple areas must have deterministic assignment so no candidate
            // belongs to two buckets and none can be issued twice in one batch.
            const bucket = fixedCategory ? ([...candidate.areas].sort()[0] ?? 'unclassified') : candidate.category;
            buckets.set(bucket, [...(buckets.get(bucket) ?? []), candidate]);
        }
        if (buckets.size < 2) {
            effectiveMode = 'random';
            fallbackReason = 'Only one available category/area bucket; random selection used';
            ranked = randomized(eligible);
        } else {
            const keys = [...buckets.keys()].sort((a, b) => seededKey(seed, a).localeCompare(seededKey(seed, b)));
            for (const key of keys) buckets.set(key, randomized(buckets.get(key)!, key));
            ranked = [];
            let depth = 0;
            while (ranked.length < eligible.length) {
                for (const key of keys) {
                    const value = buckets.get(key)![depth];
                    if (value) ranked.push(value);
                }
                depth++;
            }
        }
    } else if (mode === 'unexplored') {
        // Served-only deliveries are not inspected and must not count as history.
        const inspected = new Map<string, { count: number; recent: number }>();
        for (const check of history) {
            if (check.checkStatus !== 'checked') continue;
            const previous = inspected.get(check.signalId) ?? { count: 0, recent: 0 };
            inspected.set(check.signalId, {
                count: previous.count + 1,
                recent: Math.max(previous.recent, check.checkedAt?.getTime() ?? 0),
            });
        }
        ranked = randomized(eligible).sort((a, b) => {
            const left = inspected.get(a.id) ?? { count: 0, recent: 0 };
            const right = inspected.get(b.id) ?? { count: 0, recent: 0 };
            return left.count - right.count || left.recent - right.recent;
        });
        if (!inspected.size) fallbackReason = 'No prior inspected checks; seeded random tie-breaking used';
    } else {
        // Only the signed-in owner's historical observations reach this function.
        // Suspected != human confirmed. Both are private history signals, with
        // confirmed given explicit precedence; no global-user data influences ranking.
        const risk = new Map<string, { confirmed: number; suspected: number; recent: number }>();
        for (const check of history) {
            if (check.checkStatus !== 'checked' || check.finding !== 'suspected') continue;
            const prior = risk.get(check.signalId) ?? { confirmed: 0, suspected: 0, recent: 0 };
            risk.set(check.signalId, {
                confirmed: prior.confirmed + (check.userVerdict === 'confirmed' ? 1 : 0),
                suspected: prior.suspected + 1,
                recent: Math.max(prior.recent, check.checkedAt?.getTime() ?? 0),
            });
        }
        if (![...eligible].some((item) => risk.has(item.id))) {
            effectiveMode = 'random';
            fallbackReason = 'No prior suspected or confirmed findings in this history scope; random sample used';
            ranked = randomized(eligible);
        } else {
            ranked = randomized(eligible).sort((a, b) => {
                const left = risk.get(a.id) ?? { confirmed: 0, suspected: 0, recent: 0 };
                const right = risk.get(b.id) ?? { confirmed: 0, suspected: 0, recent: 0 };
                return (
                    right.confirmed - left.confirmed || right.suspected - left.suspected || right.recent - left.recent
                );
            });
        }
    }
    return {
        ids: ranked.slice(0, size).map((item) => item.id),
        requestedMode: mode,
        effectiveMode,
        seed,
        candidateCount,
        eligibleCount: eligible.length,
        excludedCount,
        fallbackReason,
    };
}
