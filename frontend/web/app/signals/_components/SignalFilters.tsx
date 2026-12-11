'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

import { catalogFacetOptions } from '@iron-bro/contracts/api';
import type { CatalogFacetKey, CatalogSortBy } from '@iron-bro/contracts/api';
import { signalAreas } from '../_utils/categories';
import type { SignalCategory } from '../_utils/categories';
import { categoryLabel, areaLabel } from '../_utils/categoryLabel';
import type { CatalogFilters, CatalogPageSize } from '../_utils/catalog';
import {
    catalogFacetSelection,
    applyCatalogFacetDraft,
    applyCatalogSortDraft,
    areCatalogFiltersEqual,
    updateCatalogDraftFilter,
    appliedCatalogUrl,
    DEFAULT_SORT_BY,
    DEFAULT_SORT_ORDER,
} from '../_utils/catalog';
import { FiltersCard, type FilterFieldConfig } from './FiltersCard';
import type { FilterOption } from './FilterSelect';
import { SortCard } from './SortCard';
import styles from '../signals.module.css';

type SignalFiltersProps = {
    filters: CatalogFilters;
    categories: readonly SignalCategory[];
    pageSize: CatalogPageSize;
    /** Keep the same filter sidebar within a signal-set detail route. */
    basePath?: string;
    fixedSetId?: string;
    /** Live status of the catalog API request for the applied URL. */
    catalogFetching?: boolean;
};

type SignalFilterKey = 'category' | 'area' | CatalogFacetKey;

const additionalFacets = [
    ['architectureStyles', 'Architecture style'],
    ['runtimes', 'Runtime'],
    ['ecosystems', 'Ecosystem'],
    ['tools', 'Tools'],
    ['agentEnvironments', 'Agent environment'],
] as const satisfies readonly (readonly [CatalogFacetKey, string])[];

const facetLabels: Record<string, string> = {
    agnostic: 'Agnostic only',
    typescript: 'TypeScript',
    javascript: 'JavaScript',
    nextjs: 'Next.js',
    nodejs: 'Node.js',
    react: 'React',
    vue: 'Vue',
    angular: 'Angular',
    nestjs: 'NestJS',
    fastapi: 'FastAPI',
    aspnet: 'ASP.NET',
    'ci-cd': 'CI/CD',
    'github-actions': 'GitHub Actions',
    'claude-code': 'Claude Code',
    'github-copilot': 'GitHub Copilot',
};

const facetLabel = (value: string) =>
    facetLabels[value] ?? value.replace(/-/g, ' ').replace(/\b\w/g, (character) => character.toUpperCase());

/** Owns unapplied selections and filter actions; only Apply/Clear navigate. */
export function SignalFilters({
    filters,
    categories,
    pageSize,
    basePath = '/signals',
    fixedSetId,
    catalogFetching = false,
}: SignalFiltersProps) {
    const router = useRouter();
    const [draftFilters, setDraftFilters] = useState<CatalogFilters>(filters);
    const [isSortApplying, startSortTransition] = useTransition();
    const [isFacetApplying, startFacetTransition] = useTransition();
    const [isClearing, startClearTransition] = useTransition();
    const isApplying = isSortApplying || isFacetApplying || isClearing;
    const hasFacetDraftChanges = !areCatalogFiltersEqual(
        catalogFacetSelection(draftFilters),
        catalogFacetSelection(filters),
    );
    const hasSortDraftChanges =
        (draftFilters.sortBy ?? DEFAULT_SORT_BY) !== (filters.sortBy ?? DEFAULT_SORT_BY) ||
        (draftFilters.sortOrder ?? DEFAULT_SORT_ORDER) !== (filters.sortOrder ?? DEFAULT_SORT_ORDER);
    // The set identity is not clearable, and Clear must preserve the applied sorting.
    const baseFacets: CatalogFilters = fixedSetId ? { setId: fixedSetId } : {};
    const canClearFilters =
        !areCatalogFiltersEqual(catalogFacetSelection(draftFilters), baseFacets) ||
        !areCatalogFiltersEqual(catalogFacetSelection(filters), baseFacets);

    // SortCard only supplies valid catalog fields. Keep the chosen value immediately
    // rather than round-tripping the selection through API query validation.
    function selectSortBy(value: CatalogSortBy) {
        setDraftFilters((previous) => ({ ...previous, sortBy: value }));
    }

    function selectFilter(key: SignalFilterKey | 'sortOrder', value: string) {
        setDraftFilters((previous) => updateCatalogDraftFilter(previous, key, value));
    }

    function applyFilters() {
        if (!hasFacetDraftChanges || isApplying) return;
        startFacetTransition(() => {
            const nextFilters = applyCatalogFacetDraft(
                fixedSetId ? { ...draftFilters, setId: fixedSetId } : draftFilters,
                filters,
            );
            router.push(appliedCatalogUrl(nextFilters, pageSize, basePath));
        });
    }

    function clearFilters() {
        if (!canClearFilters || isApplying) return;
        const cleared = applyCatalogFacetDraft(baseFacets, filters);
        setDraftFilters((previous) => applyCatalogSortDraft(previous, cleared));
        if (areCatalogFiltersEqual(filters, cleared)) return;
        startClearTransition(() => {
            router.push(appliedCatalogUrl(cleared, pageSize, basePath));
        });
    }

    function applySort() {
        if (!hasSortDraftChanges || isApplying) return;
        startSortTransition(() => {
            router.push(appliedCatalogUrl(applyCatalogSortDraft(draftFilters, filters), pageSize, basePath));
        });
    }

    function facetField(key: CatalogFacetKey, label: string): FilterFieldConfig<SignalFilterKey> {
        const options: FilterOption[] = [
            {
                value: 'all',
                label:
                    key === 'languages'
                        ? 'All languages'
                        : key === 'frameworks'
                          ? 'All frameworks'
                          : key === 'architectureStyles'
                            ? 'All architecture styles'
                            : key === 'runtimes'
                              ? 'All runtimes'
                              : key === 'ecosystems'
                                ? 'All ecosystems'
                                : key === 'tools'
                                  ? 'All tools'
                                  : 'All agent environments',
            },
            ...catalogFacetOptions[key].map((value) => ({ value, label: facetLabel(value) })),
        ];
        const selected = draftFilters[key];
        // Keep URL-provided valid values even when absent from suggested options.
        if (selected && !options.some((option) => option.value === selected)) {
            options.push({ value: selected, label: facetLabel(selected) });
        }
        return { queryKey: key, label, value: selected ?? 'all', options };
    }

    const fields: FilterFieldConfig<SignalFilterKey>[] = [
        {
            queryKey: 'category',
            label: 'Category',
            value: draftFilters.category ?? 'all',
            options: [
                { value: 'all', label: 'All categories' },
                ...categories.map((item) => ({ value: item, label: categoryLabel(item) })),
            ],
        },
        {
            queryKey: 'area',
            label: 'Review area',
            value: draftFilters.area ?? 'all',
            options: [
                { value: 'all', label: 'All areas' },
                ...signalAreas.map((item) => ({ value: item, label: areaLabel(item) })),
            ],
        },
        facetField('languages', 'Language'),
        facetField('frameworks', 'Framework'),
    ];
    const extraFields = additionalFacets.map(([key, label]) => facetField(key, label));

    return (
        <aside className={styles.sidebar} aria-label="Catalog filters">
            <SortCard
                includePublishedAt
                sortBy={draftFilters.sortBy ?? DEFAULT_SORT_BY}
                sortOrder={draftFilters.sortOrder ?? DEFAULT_SORT_ORDER}
                onSortByChange={selectSortBy}
                onSortOrderChange={(value) => selectFilter('sortOrder', value)}
                onApply={applySort}
                applyDisabled={!hasSortDraftChanges || isApplying}
                loading={isSortApplying || (catalogFetching && !hasSortDraftChanges && !isFacetApplying && !isClearing)}
            />
            <FiltersCard
                fields={fields}
                extraFields={extraFields}
                initiallyExpanded={additionalFacets.some(([key]) => Boolean(filters[key]))}
                onFieldChange={selectFilter}
                onApply={applyFilters}
                onClear={clearFilters}
                applyDisabled={!hasFacetDraftChanges || isApplying}
                clearDisabled={!canClearFilters || isApplying}
                applyLoading={isFacetApplying}
                clearLoading={isClearing}
            />
        </aside>
    );
}
