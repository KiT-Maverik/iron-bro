/** Abbreviate large counts, e.g. 1.1K, 1.1M and 1.1B. */
export function formatCompactNumber(value: number): string {
    return new Intl.NumberFormat('en-US', {
        notation: 'compact',
        compactDisplay: 'short',
        maximumFractionDigits: 1,
    }).format(value);
}
