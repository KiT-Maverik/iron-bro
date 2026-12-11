/** Live, sorted set metadata: no category/area cache is written to the database. */
export function deriveSignalSetCoverage<C extends string, A extends string>(
    members: ReadonlyArray<{ category: C; areas: readonly A[] }>,
) {
    const counts = new Map<C, number>();
    const allAreas = new Set<A>();
    for (const member of members) {
        counts.set(member.category, (counts.get(member.category) ?? 0) + 1);
        for (const area of member.areas) allAreas.add(area);
    }
    return {
        areas: [...allAreas].sort(),
        categories: [...counts.entries()]
            .map(([category, count]) => ({ category, count }))
            .sort((a, b) => b.count - a.count || a.category.localeCompare(b.category)),
    };
}
