/** Shared editorial bounds for concise agent-readable Iron Bro news. */
export const newsConstraints = {
    title: { minLength: 1, maxLength: 120 },
    description: { minLength: 1, maxLength: 500 },
    pageSize: 10,
    agentBatchSize: 10,
} as const;

/** PostgreSQL char_length measures Unicode code points, not UTF-16 units. */
export function newsTextLengthValid(
    value: string,
    bounds: { readonly minLength: number; readonly maxLength: number },
): boolean {
    const length = Array.from(value).length;
    return length >= bounds.minLength &&
        length <= bounds.maxLength &&
        value.replace(/^ +| +$/g, '').length > 0;
}

/** Stable editorial categories. Stored as TEXT with an explicit database CHECK. */
export const newsCategories = ['info', 'mcp', 'agents', 'signals', 'benchmarks', 'updates'] as const;
export type NewsCategory = (typeof newsCategories)[number];
