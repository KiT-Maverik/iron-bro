import { ListSignalSets_Input_Schema, catalogFacetKeys } from '@iron-bro/contracts/api';
import type { SignalSetDirectoryFilters } from './setTypes';

/** Restore each valid URL facet independently: one malformed key must not erase others. */
export function resolveSetDirectoryFilters(
    params: Record<string, string | string[] | undefined>,
): SignalSetDirectoryFilters {
    const keys = ['type', 'category', 'area', ...catalogFacetKeys, 'sortBy', 'sortOrder'] as const;
    const selected: Record<string, string | undefined> = {};
    for (const key of keys) {
        const value = params[key];
        if (typeof value !== 'string') continue;
        const parsed = ListSignalSets_Input_Schema.shape[key].safeParse(value);
        if (parsed.success) selected[key] = parsed.data;
    }
    const { limit, page, ...filters } = ListSignalSets_Input_Schema.parse(selected);
    void limit;
    void page;
    return { ...filters, sortBy: filters.sortBy ?? 'weight', sortOrder: filters.sortOrder ?? 'desc' };
}
