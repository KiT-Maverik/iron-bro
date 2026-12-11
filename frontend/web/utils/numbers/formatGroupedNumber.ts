/** Format human-readable numbers with spaces between three-digit groups. */
export function formatGroupedNumber(value: number, fractionDigits = 0): string {
    return new Intl.NumberFormat('en-US', {
        useGrouping: true,
        minimumFractionDigits: fractionDigits,
        maximumFractionDigits: fractionDigits,
    })
        .format(value)
        .replaceAll(',', ' ');
}
