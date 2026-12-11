export type Count = { value: string; count: number };

/**
 * Each bar represents a share of all signals, not a share of the tagged values.
 * Explicitly account for signals with no tag, while allowing several tags per signal.
 */
export function facetCounts(valuesBySignal: readonly (readonly string[])[]): Count[] {
    const counts = new Map<string, number>();
    let unspecified = 0;

    for (const values of valuesBySignal) {
        if (values.length === 0) {
            unspecified += 1;
            continue;
        }
        for (const value of new Set(values)) counts.set(value, (counts.get(value) ?? 0) + 1);
    }

    const entries = [...counts]
        .map(([value, count]) => ({ value, count }))
        .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));
    return unspecified > 0 ? [...entries, { value: 'Not specified', count: unspecified }] : entries;
}
