/** Pure checkbox selection rules shared by Review Profiles and catalog filters. */
export function nextMultiSelectValues(
    selected: readonly string[],
    item: string,
    maxSelected?: number,
    exclusiveValue?: string,
): string[] {
    if (selected.includes(item)) return selected.filter((value) => value !== item);
    if (item === exclusiveValue) return [item];
    const retained = selected.filter((value) => value !== exclusiveValue);
    if (maxSelected !== undefined && retained.length >= maxSelected) return [...selected];
    return [...retained, item];
}
