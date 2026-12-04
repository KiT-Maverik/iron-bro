import { ListSignals_Input_Schema, PaginationPage_Schema, PaginationLimit_Schema, catalogFacetKeys } from '@iron-bro/contracts/api';
import type { CatalogFacetKey, ListSignals_Input } from '@iron-bro/contracts/api';
import { validCategory, validArea } from './categories';

/** Keep the initial server prefetch in lockstep with the client catalog pagination. */
export const CATALOG_PAGE_SIZE = 12;
export const CATALOG_PAGE_SIZES = [4, 8, 12, 24] as const;
export type CatalogPageSize = (typeof CATALOG_PAGE_SIZES)[number];

export function catalogPageCount(totalCount: number, pageSize: CatalogPageSize): number {
    return Math.ceil(totalCount / pageSize);
}
export type CatalogFilters = Omit<ListSignals_Input, 'cursor' | 'limit' | 'page'>;
export type CatalogSearchParams = Record<string, string | string[] | undefined>;

export type CatalogPagination = { page: number; pageSize: CatalogPageSize };

/** Strictly resolve shareable pagination parameters, ignoring malformed URLs. */
export function resolveCatalogPagination(params: CatalogSearchParams): CatalogPagination {
    const rawPage = params.page;
    const parsedPage =
        typeof rawPage === 'string' && /^[1-9]\d*$/.test(rawPage)
            ? PaginationPage_Schema.safeParse(rawPage)
            : { success: false as const };
    const parsedPageSize = PaginationLimit_Schema.safeParse(params.pageSize);
    return {
        page: parsedPage.success ? parsedPage.data : 1,
        pageSize: parsedPageSize.success
            ? (CATALOG_PAGE_SIZES.find((size) => size === parsedPageSize.data) ?? CATALOG_PAGE_SIZE)
            : CATALOG_PAGE_SIZE,
    };
}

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
export function catalogSearchQuery(
    filters: CatalogFilters,
    allCategories = false,
    pagination?: CatalogPagination,
): string {
    const query = new URLSearchParams();
    if (filters.category) query.set('category', filters.category);
    else if (allCategories) query.set('category', 'all');
    if (filters.area) query.set('area', filters.area);
    if (filters.setId) query.set('setId', filters.setId);
    for (const key of catalogFacetKeys) {
        if (filters[key]) query.set(key, filters[key]);
    }
    if (pagination) {
        query.set('page', String(pagination.page));
        query.set('pageSize', String(pagination.pageSize));
    }
    return query.toString();
}

/** A default AIE category is an actual constraint: Clear removes it as well. */
export function hasActiveCatalogFilters(filters: CatalogFilters): boolean {
    return Boolean(filters.category || filters.area || filters.setId || catalogFacetKeys.some((key) => filters[key]));
}

/** Any selected category (including the initial AIE category) is an active, clearable filter. */
export function hasClearableCatalogFilters(draft: CatalogFilters, applied: CatalogFilters): boolean {
    return hasActiveCatalogFilters(draft) || hasActiveCatalogFilters(applied);
}

/** Editing a filter is local form state. Navigation happens only when applying. */
export function updateCatalogDraftFilter(
    draft: CatalogFilters,
    key: 'category' | 'area' | CatalogFacetKey,
    value: string,
): CatalogFilters {
    const next = { ...draft };
    if (value === 'all') {
        delete next[key];
    } else if (key === 'category') {
        const category = validCategory(value);
        if (category) next.category = category;
    } else if (key === 'area') {
        const area = validArea(value);
        if (area) next.area = area;
    } else if (ListSignals_Input_Schema.shape[key].safeParse(value).success) {
        next[key] = value;
    }
    return next;
}

/** Canonical comparison ignores implicit/explicit all-category URL spelling. */
export function areCatalogFiltersEqual(left: CatalogFilters, right: CatalogFilters): boolean {
    return catalogSearchQuery(left, true) === catalogSearchQuery(right, true);
}

/** Applying a cleared draft must not silently restore the server's AIE default. */
export function appliedCatalogUrl(filters: CatalogFilters, pageSize?: CatalogPageSize): string {
    return '/signals?' + catalogSearchQuery(filters, true, pageSize ? { page: 1, pageSize } : undefined);
}
