'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import type { PaginationPageSize } from '@iron-bro/contracts/api';
import { catalogFacetOptions } from '@iron-bro/contracts/api';
import { signalAreas, signalCategories } from '../signals/_utils/categories';
import { categoryLabel, areaLabel } from '../signals/_utils/categoryLabel';
import { FilterSelect, type FilterOption } from '../signals/_components/FilterSelect';
import { SidebarCard, SidebarCardDivider, SidebarCardHeading } from '../_components/SidebarCard';
import { SIGNAL_SET_TYPES, type SignalSetType, type SignalSetDirectoryFilters } from './setTypes';
import styles from '../signals/signals.module.css';
import setStyles from './sets.module.css';

type FilterKey = 'category' | 'area' | 'languages' | 'frameworks';
type FacetDraft = Partial<Record<FilterKey, string>>;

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

function technologyOptions(key: 'languages' | 'frameworks'): FilterOption[] {
    return [
        { value: 'all', label: key === 'languages' ? 'All languages' : 'All frameworks' },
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
    const [selectedType, setSelectedType] = useState<SignalSetType | null>(filters.type ?? null);
    const [draft, setDraft] = useState<FacetDraft>({
        category: filters.category, area: filters.area, languages: filters.languages, frameworks: filters.frameworks,
    });

    useEffect(() => {
        setSelectedType(filters.type ?? null);
        setDraft({
            category: filters.category, area: filters.area,
            languages: filters.languages, frameworks: filters.frameworks,
        });
    }, [filters.type, filters.category, filters.area, filters.languages, filters.frameworks]);

    const hasActiveFilters = Boolean(
        filters.type || filters.category || filters.area || filters.languages || filters.frameworks,
    );
    const isDirty = selectedType !== (filters.type ?? null) ||
        (['category', 'area', 'languages', 'frameworks'] as const).some((key) => (draft[key] || undefined) !== filters[key]);

    function navigate(type: SignalSetType | null, facets: FacetDraft) {
        const params = new URLSearchParams({ page: '1', pageSize: String(pageSize) });
        if (type) params.set('type', type);
        for (const key of ['category', 'area', 'languages', 'frameworks'] as const) {
            if (facets[key]) params.set(key, facets[key]);
        }
        router.push('/sets?' + params);
    }

    function selectFacet(key: FilterKey, value: string) {
        setDraft((current) => ({ ...current, [key]: value === 'all' ? undefined : value }));
    }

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
                                <button
                                    key={option.value}
                                    type="button"
                                    className={setStyles.typeOption}
                                    aria-pressed={selected}
                                    onClick={() => {
                                        const next = selected ? null : option.value;
                                        setSelectedType(next);
                                        navigate(next, draft);
                                    }}
                                >
                                    <span>{option.label}</span>
                                    {selected && (
                                        <span className={setStyles.deselectIcon} aria-hidden="true">
                                            <svg viewBox="0 0 24 24" focusable="false">
                                                <path
                                                    d="M18 6 6 18M6 6l12 12"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeLinecap="round"
                                                    strokeWidth="2"
                                                />
                                            </svg>
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </SidebarCard>
                <SidebarCard>
                    <SidebarCardHeading>Filters</SidebarCardHeading>
                    <SidebarCardDivider />
                    <FilterSelect
                        label="Category"
                        value={draft.category ?? 'all'}
                        options={[
                            { value: 'all', label: 'All categories' },
                            ...signalCategories.map((value) => ({ value, label: categoryLabel(value) })),
                        ]}
                        onChange={(value) => selectFacet('category', value)}
                    />
                    <FilterSelect
                        label="Review area"
                        value={draft.area ?? 'all'}
                        options={[
                            { value: 'all', label: 'All areas' },
                            ...signalAreas.map((value) => ({ value, label: areaLabel(value) })),
                        ]}
                        onChange={(value) => selectFacet('area', value)}
                    />
                    <FilterSelect
                        label="Language"
                        value={draft.languages ?? 'all'}
                        options={technologyOptions('languages')}
                        onChange={(value) => selectFacet('languages', value)}
                    />
                    <FilterSelect
                        label="Framework"
                        value={draft.frameworks ?? 'all'}
                        options={technologyOptions('frameworks')}
                        onChange={(value) => selectFacet('frameworks', value)}
                    />
                    <div className={setStyles.filterActions}>
                        <button
                            type="button"
                            className={styles.applyFilters}
                            disabled={!isDirty}
                            onClick={() => navigate(selectedType, draft)}
                        >
                            Apply filters
                        </button>
                        <button
                            type="button"
                            className={styles.clearFilters}
                            disabled={!hasActiveFilters && !isDirty}
                            onClick={() => {
                                setDraft({});
                                setSelectedType(null);
                                navigate(null, {});
                            }}
                        >
                            Clear filters
                        </button>
                    </div>
                </SidebarCard>
            </aside>
            <div className={styles.results}>{children}</div>
        </div>
    );
}
