import { ListSignals_Input_Schema, catalogFacetKeys } from '@iron-bro/contracts/api';
import type { CatalogFacetKey, ListSignals_Input } from '@iron-bro/contracts/api';
import { validCategory, validArea } from './categories';

/** Keep the initial server prefetch in lockstep with the client catalog pagination. */
export const CATALOG_PAGE_SIZE = 12;
export type CatalogFilters = Omit<ListSignals_Input, 'cursor' | 'limit'>;
export type CatalogSearchParams = Record<string, string | string[] | undefined>;

/** Resolve defaults on the server, before the query and client hydration. */
export function resolveCatalogFilters(params: CatalogSearchParams): CatalogFilters {
    const category = validCategory(params.category) ?? undefined;
    const area = validArea(params.area) ?? undefined;
    const setId =
        typeof params.setId === 'string' && ListSignals_Input_Schema.shape.setId.safeParse(params.setId).success
            ? params.setId
            : undefined;
    const facets: Partial<Record<CatalogFacetKey, string>> = {};
    for (const key of catalogFacetKeys) {
        const value = params[key];
        if (typeof value === 'string' && ListSignals_Input_Schema.shape[key].safeParse(value).success) {
            facets[key] = value.trim();
        }
    }
    return {
        // An explicit category=all prevents the implicit AIE fallback.
        ...(category ? { category } : params.category === 'all' || setId || area ? {} : { category: 'AIE' as const }),
        ...(area ? { area } : {}),
        ...(setId ? { setId } : {}),
        ...facets,
    };
}

/** Shared URL state for navigation to signal details and back. */
export function catalogSearchQuery(filters: CatalogFilters, allCategories = false): string {
    const query = new URLSearchParams();
    if (filters.category) query.set('category', filters.category);
    else if (allCategories) query.set('category', 'all');
    if (filters.area) query.set('area', filters.area);
    if (filters.setId) query.set('setId', filters.setId);
    for (const key of catalogFacetKeys) {
        if (filters[key]) query.set(key, filters[key]);
    }
    return query.toString();
}

/** A default AIE category is an actual constraint: Clear removes it as well. */
export function hasActiveCatalogFilters(filters: CatalogFilters): boolean {
    return Boolean(
        filters.category ||
            filters.area ||
            filters.setId ||
            catalogFacetKeys.some((key) => filters[key]),
    );
}
