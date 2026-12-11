'use client';

import { useState, useTransition, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import type { PaginationPageSize } from '@iron-bro/contracts/api';
import { catalogFacetOptions, catalogFacetKeys, splitCatalogFilter } from '@iron-bro/contracts/api';
import type { CatalogFacetKey } from '@iron-bro/contracts/api';
import { signalAreas, signalCategories } from '../signals/_utils/categories';
import { categoryLabel, areaLabel } from '../signals/_utils/categoryLabel';
import { FiltersCard, type FilterFieldConfig } from '../signals/_components/FiltersCard';
import type { FilterOption } from '../signals/_components/FilterSelect';
import { SortCard } from '../signals/_components/SortCard';
import {
    SidebarCard,
    SidebarCardDivider,
    SidebarCardFilterOption,
    SidebarCardHeading,
} from '../_components/SidebarCard';
import {
    SIGNAL_SET_TYPES,
    type SignalSetType,
    type SignalSetSortBy,
    type SignalSetSortOrder,
    type SignalSetDirectoryFilters,
} from './setTypes';
import styles from '../signals/signals.module.css';
import setStyles from './sets.module.css';

type FilterKey = 'category' | 'area' | CatalogFacetKey;
type FacetDraft = Partial<Record<FilterKey, string>>;
const filterKeys: readonly FilterKey[] = ['category', 'area', ...catalogFacetKeys];
const extraFacets = [
    ['architectureStyles', 'Architecture style'],
    ['runtimes', 'Runtime'],
    ['ecosystems', 'Ecosystem'],
    ['tools', 'Tools'],
    ['agentEnvironments', 'Agent environment'],
] as const satisfies readonly (readonly [CatalogFacetKey, string])[];

const technologyLabels: Readonly<Record<string, string>> = {
    agnostic: 'Agnostic only',
    typescript: 'TypeScript',
    javascript: 'JavaScript',
    react: 'React',
    vue: 'Vue',
    angular: 'Angular',
    nextjs: 'Next.js',
    nestjs: 'NestJS',
    fastapi: 'FastAPI',
    aspnet: 'ASP.NET',
};

function technologyLabel(value: string): string {
    return technologyLabels[value] ?? value.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function technologyOptions(key: CatalogFacetKey): FilterOption[] {
    const labels: Record<CatalogFacetKey, string> = {
        architectureStyles: 'architecture styles',
        languages: 'languages',
        frameworks: 'frameworks',
        runtimes: 'runtimes',
        ecosystems: 'ecosystems',
        tools: 'tools',
        agentEnvironments: 'agent environments',
    };
    return [
        { value: 'all', label: 'All ' + labels[key] },
        ...catalogFacetOptions[key].map((value) => ({ value, label: technologyLabel(value) })),
    ];
}

/** URL-backed controls shared by SSR prefetch and client pagination. */
export function SignalSetsDirectory({
    children,
    filters,
    pageSize,
}: {
    children: ReactNode;
    filters: SignalSetDirectoryFilters;
    pageSize: PaginationPageSize;
}) {
    const router = useRouter();
    const [isSortApplying, startSortTransition] = useTransition();
    const [isFacetApplying, startFacetTransition] = useTransition();
    const [isClearing, startClearTransition] = useTransition();
    const isApplying = isSortApplying || isFacetApplying || isClearing;
    const selectedType = filters.type ?? null;
    const [selectedSortBy, setSelectedSortBy] = useState<SignalSetSortBy>(filters.sortBy ?? 'weight');
    const [selectedSortOrder, setSelectedSortOrder] = useState<SignalSetSortOrder>(filters.sortOrder ?? 'desc');
    const hasSortChanges =
        selectedSortBy !== (filters.sortBy ?? 'weight') || selectedSortOrder !== (filters.sortOrder ?? 'desc');
    const [draft, setDraft] = useState<FacetDraft>(() =>
        Object.fromEntries(filterKeys.map((key) => [key, filters[key]])) as FacetDraft,
    );
    const hasActiveFilters = filterKeys.some((key) => Boolean(filters[key]));
    const isDirty = filterKeys.some((key) => (draft[key] || undefined) !== filters[key]);
    const appliedFacets = Object.fromEntries(filterKeys.map((key) => [key, filters[key]])) as FacetDraft;

    function navigate(
        type: SignalSetType | null,
        facets: FacetDraft,
        sortBy: SignalSetSortBy = filters.sortBy ?? 'weight',
        sortOrder: SignalSetSortOrder = filters.sortOrder ?? 'desc',
    ) {
        const params = new URLSearchParams({ page: '1', pageSize: String(pageSize) });
        if (type) params.set('type', type);
        if (sortBy !== 'weight' || sortOrder !== 'desc') {
            params.set('sortBy', sortBy);
            if (sortOrder !== 'desc') params.set('sortOrder', sortOrder);
        }
        for (const key of filterKeys) {
            if (facets[key]) params.set(key, facets[key]);
        }
        router.push('/sets?' + params);
    }

    function selectFacet(key: FilterKey, value: string) {
        setDraft((current) => ({ ...current, [key]: value === 'all' ? undefined : value }));
    }

    function facetField(key: CatalogFacetKey, label: string): FilterFieldConfig<FilterKey> {
        const options = technologyOptions(key);
        for (const value of splitCatalogFilter(draft[key])) {
            if (!options.some((option) => option.value === value)) {
                options.push({ value, label: technologyLabel(value) });
            }
        }
        return { queryKey: key, label, value: draft[key] ?? 'all', options };
    }

    const fields: FilterFieldConfig<FilterKey>[] = [
        {
            queryKey: 'category',
            label: 'Category',
            value: draft.category ?? 'all',
            options: [
                { value: 'all', label: 'All categories' },
                ...signalCategories.map((value) => ({ value, label: categoryLabel(value) })),
            ],
        },
        {
            queryKey: 'area',
            label: 'Review area',
            value: draft.area ?? 'all',
            options: [
                { value: 'all', label: 'All areas' },
                ...signalAreas.map((value) => ({ value, label: areaLabel(value) })),
            ],
        },
        facetField('languages', 'Language'),
        facetField('frameworks', 'Framework'),
    ];
    const moreFields = extraFacets.map(([key, label]) => facetField(key, label));

    return (
        <div className={styles.catalogLayout}>
            <aside className={styles.sidebar} aria-label="Signal set navigation">
                <SidebarCard>
                    <SidebarCardHeading>Prebaked</SidebarCardHeading>
                    <SidebarCardDivider />
                    <div className={setStyles.verticalOptions} role="group" aria-label="Signal set types">
                        {SIGNAL_SET_TYPES.map((option) => {
                            const selected = selectedType === option.value;
                            return (
                                <SidebarCardFilterOption
                                    key={option.value}
                                    active={selected}
                                    onClick={() => navigate(selected ? null : option.value, appliedFacets)}
                                >
                                    {option.label}
                                </SidebarCardFilterOption>
                            );
                        })}
                    </div>
                </SidebarCard>
                <SortCard
                    sortBy={selectedSortBy}
                    sortOrder={selectedSortOrder}
                    onSortByChange={setSelectedSortBy}
                    onSortOrderChange={setSelectedSortOrder}
                    onApply={() =>
                        startSortTransition(() =>
                            navigate(selectedType, appliedFacets, selectedSortBy, selectedSortOrder),
                        )
                    }
                    applyDisabled={!hasSortChanges || isApplying}
                    loading={isSortApplying}
                />
                <FiltersCard
                    fields={fields}
                    extraFields={moreFields}
                    initiallyExpanded={extraFacets.some(([key]) => Boolean(filters[key]))}
                    onFieldChange={selectFacet}
                    onApply={() => {
                        if (!isDirty || isApplying) return;
                        startFacetTransition(() => navigate(selectedType, draft));
                    }}
                    onClear={() => {
                        if ((!hasActiveFilters && !isDirty) || isApplying) return;
                        setDraft({});
                        if (hasActiveFilters) startClearTransition(() => navigate(selectedType, {}));
                    }}
                    applyDisabled={!isDirty || isApplying}
                    clearDisabled={(!hasActiveFilters && !isDirty) || isApplying}
                    applyLoading={isFacetApplying}
                    clearLoading={isClearing}
                />
            </aside>
            <div className={styles.results}>{children}</div>
        </div>
    );
}
