import {
    ListSignals_Input_Schema,
    PaginationPage_Schema,
    PaginationPageSize_Schema,
    PAGINATION_PAGE_SIZES,
    DEFAULT_PAGE_SIZE,
    catalogFacetKeys,
    defaultPublicCatalogSort,
} from '@iron-bro/contracts/api';
import type {
    CatalogFacetKey,
    CatalogSortBy,
    CatalogSortOrder,
    ListSignals_Input,
    PaginationPageSize,
} from '@iron-bro/contracts/api';

/** Keep the initial server prefetch in lockstep with the client catalog pagination. */
export const CATALOG_PAGE_SIZE = DEFAULT_PAGE_SIZE;
export const CATALOG_PAGE_SIZES = PAGINATION_PAGE_SIZES;
export type CatalogPageSize = PaginationPageSize;

export function catalogPageCount(totalCount: number, pageSize: CatalogPageSize): number {
    return Math.ceil(totalCount / pageSize);
}
export type CatalogFilters = Omit<ListSignals_Input, 'cursor' | 'limit' | 'page'>;
export type CatalogSearchParams = Record<string, string | string[] | undefined>;

export type CatalogPagination = { page: number; pageSize: CatalogPageSize };

export const DEFAULT_SORT_BY: CatalogSortBy = defaultPublicCatalogSort.sortBy;
export const DEFAULT_SORT_ORDER: CatalogSortOrder = defaultPublicCatalogSort.sortOrder;

/** Strictly resolve shareable pagination parameters, ignoring malformed URLs. */
export function resolveCatalogPagination(params: CatalogSearchParams): CatalogPagination {
    const rawPage = params.page;
    const parsedPage =
        typeof rawPage === 'string' && /^[1-9]\d*$/.test(rawPage)
            ? PaginationPage_Schema.safeParse(rawPage)
            : { success: false as const };
    const pageSize = PaginationPageSize_Schema.parse(params.pageSize);
    return {
        page: parsedPage.success ? parsedPage.data : 1,
        pageSize,
    };
}

/** Resolve defaults on the server, before the query and client hydration. */
export function resolveCatalogFilters(params: CatalogSearchParams): CatalogFilters {
    const parsedCategory =
        typeof params.category === 'string' ? ListSignals_Input_Schema.shape.category.safeParse(params.category) : null;
    const category = parsedCategory?.success ? parsedCategory.data : undefined;
    const parsedArea =
        typeof params.area === 'string' ? ListSignals_Input_Schema.shape.area.safeParse(params.area) : null;
    const area = parsedArea?.success ? parsedArea.data : undefined;
    const setId =
        typeof params.setId === 'string' && ListSignals_Input_Schema.shape.setId.safeParse(params.setId).success
            ? params.setId
            : undefined;
    const facets: Partial<Record<CatalogFacetKey, string>> = {};
    for (const key of catalogFacetKeys) {
        const value = params[key];
        if (typeof value === 'string' && ListSignals_Input_Schema.shape[key].safeParse(value).success) {
            facets[key] = ListSignals_Input_Schema.shape[key].parse(value);
        }
    }
    const sortByCandidate = ListSignals_Input_Schema.shape.sortBy.safeParse(params.sortBy);
    const requestedSortBy =
        typeof params.sortBy === 'string' && sortByCandidate.success ? sortByCandidate.data : undefined;
    const sortBy: CatalogSortBy = requestedSortBy ?? DEFAULT_SORT_BY;
    const sortOrder: CatalogSortOrder = requestedSortBy && params.sortOrder === 'asc' ? 'asc' : DEFAULT_SORT_ORDER;
    return {
        // An explicit category=all prevents the implicit AIE fallback.
        ...(category
            ? { category }
            : params.category === 'all' || setId || area || Object.keys(facets).length
              ? {}
              : { category: 'AIE' as const }),
        ...(area ? { area } : {}),
        ...(setId ? { setId } : {}),
        ...facets,
        sortBy,
        sortOrder,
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
    const sortBy = filters.sortBy ?? DEFAULT_SORT_BY;
    const sortOrder = filters.sortOrder ?? DEFAULT_SORT_ORDER;
    if (sortBy !== DEFAULT_SORT_BY || sortOrder !== DEFAULT_SORT_ORDER) {
        query.set('sortBy', sortBy);
        if (sortOrder !== DEFAULT_SORT_ORDER) query.set('sortOrder', sortOrder);
    }
    if (pagination) {
        query.set('page', String(pagination.page));
        query.set('pageSize', String(pagination.pageSize));
    }
    return query.toString();
}

/** A default AIE category is an actual constraint: Clear removes it as well. */
export function hasActiveCatalogFilters(filters: CatalogFilters): boolean {
    return Boolean(
        filters.category ||
        filters.area ||
        filters.setId ||
        (filters.sortBy && filters.sortBy !== DEFAULT_SORT_BY) ||
        (filters.sortOrder && filters.sortOrder !== DEFAULT_SORT_ORDER) ||
        catalogFacetKeys.some((key) => filters[key]),
    );
}

/** Any selected category (including the initial AIE category) is an active, clearable filter. */
export function hasClearableCatalogFilters(draft: CatalogFilters, applied: CatalogFilters): boolean {
    return hasActiveCatalogFilters(draft) || hasActiveCatalogFilters(applied);
}

/** Editing a filter is local form state. Navigation happens only when applying. */
export function updateCatalogDraftFilter(
    draft: CatalogFilters,
    key: 'category' | 'area' | 'sortBy' | 'sortOrder' | CatalogFacetKey,
    value: string,
): CatalogFilters {
    const next = { ...draft };
    if (key === 'sortBy') {
        if (value === 'all') {
            next.sortBy = DEFAULT_SORT_BY;
            next.sortOrder = DEFAULT_SORT_ORDER;
        } else if (ListSignals_Input_Schema.shape.sortBy.safeParse(value).success) {
            next.sortBy = value as CatalogSortBy;
        }
        return next;
    }
    if (key === 'sortOrder') {
        if (value === 'asc' || value === 'desc') next.sortOrder = value;
        return next;
    }
    if (value === 'all') {
        delete next[key];
    } else if (key === 'category' || key === 'area') {
        const parsed = ListSignals_Input_Schema.shape[key].safeParse(value);
        if (parsed.success) next[key] = parsed.data;
    } else {
        const parsed = ListSignals_Input_Schema.shape[key].safeParse(value);
        if (parsed.success) next[key] = parsed.data;
    }
    return next;
}

/** Canonical comparison ignores implicit/explicit all-category URL spelling. */
export function areCatalogFiltersEqual(left: CatalogFilters, right: CatalogFilters): boolean {
    return catalogSearchQuery(left, true) === catalogSearchQuery(right, true);
}

/** Compare facet selections without considering pending sort changes. */
export function catalogFacetSelection(filters: CatalogFilters): CatalogFilters {
    const { sortBy: _sortBy, sortOrder: _sortOrder, ...facets } = filters;
    void _sortBy;
    void _sortOrder;
    return facets;
}

/** Applying Filters must preserve the currently applied (not drafted) sort. */
export function applyCatalogFacetDraft(draft: CatalogFilters, applied: CatalogFilters): CatalogFilters {
    return {
        ...draft,
        sortBy: applied.sortBy ?? DEFAULT_SORT_BY,
        sortOrder: applied.sortOrder ?? DEFAULT_SORT_ORDER,
    };
}

/** Applying Sort must preserve the currently applied (not drafted) facets. */
export function applyCatalogSortDraft(draft: CatalogFilters, applied: CatalogFilters): CatalogFilters {
    return {
        ...applied,
        sortBy: draft.sortBy ?? DEFAULT_SORT_BY,
        sortOrder: draft.sortOrder ?? DEFAULT_SORT_ORDER,
    };
}

/** Applying a cleared draft must not silently restore the server's AIE default. */
export function appliedCatalogUrl(filters: CatalogFilters, pageSize?: CatalogPageSize, basePath = '/signals'): string {
    return basePath + '?' + catalogSearchQuery(filters, true, pageSize ? { page: 1, pageSize } : undefined);
}
