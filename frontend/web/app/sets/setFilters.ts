import { ListSignals_Input_Schema } from '@iron-bro/contracts/api';
import type { SignalSetDirectoryEntry, PaginationPageSize } from '@iron-bro/contracts/api';
import { validCategory, validArea } from '../signals/_utils/categories';
import type { SignalCategory, SignalArea } from '../signals/_utils/categories';
import type { SignalSetKind } from './setKinds';

export type SetFacetFilters = {
    category?: SignalCategory;
    area?: SignalArea;
    languages?: string;
    frameworks?: string;
};

export type SetDirectorySearchParams = Record<string, string | string[] | undefined>;

/** Reuse Signals catalog validators; no public API/schema changes. */
export function parseSetFacetFilters(params: SetDirectorySearchParams): SetFacetFilters {
    const category = validCategory(params.category) ?? undefined;
    const area = validArea(params.area) ?? undefined;
    const languages = ListSignals_Input_Schema.shape.languages.safeParse(params.languages);
    const frameworks = ListSignals_Input_Schema.shape.frameworks.safeParse(params.frameworks);
    return {
        ...(category ? { category } : {}),
        ...(area ? { area } : {}),
        ...(languages.success && languages.data ? { languages: languages.data } : {}),
        ...(frameworks.success && frameworks.data ? { frameworks: frameworks.data } : {}),
    };
}

export function hasSetFacetFilters(filters: SetFacetFilters): boolean {
    return Boolean(filters.category || filters.area || filters.languages || filters.frameworks);
}

/** Preserve type and four facets when paging, changing type or applying filters. */
export function setDirectoryUrl(
    kind: SignalSetKind,
    filters: SetFacetFilters,
    page: number,
    pageSize: PaginationPageSize,
): string {
    const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
    if (kind !== 'all') params.set('kind', kind);
    if (filters.category) params.set('category', filters.category);
    if (filters.area) params.set('area', filters.area);
    if (filters.languages) params.set('languages', filters.languages);
    if (filters.frameworks) params.set('frameworks', filters.frameworks);
    return '/sets?' + params;
}

/** Temporary set-level coverage matching; future SQL should use same-signal predicates. */
export function matchesSetFacets(
    set: Pick<SignalSetDirectoryEntry, 'categories' | 'areas' | 'languages' | 'frameworks'>,
    filters: SetFacetFilters,
): boolean {
    if (filters.category && !set.categories.includes(filters.category)) return false;
    if (filters.area && !set.areas.includes(filters.area)) return false;
    if (
        filters.languages &&
        !set.languages.includes(filters.languages) &&
        !(filters.languages !== 'agnostic' && set.languages.includes('agnostic'))
    )
        return false;
    if (
        filters.frameworks &&
        !set.frameworks.includes(filters.frameworks) &&
        !(filters.frameworks !== 'agnostic' && set.frameworks.includes('agnostic'))
    )
        return false;
    return true;
}
