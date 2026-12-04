'use client';

import { useEffect, useState, useTransition, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { catalogFacetOptions } from '@iron-bro/contracts/api';
import type { PaginationPageSize } from '@iron-bro/contracts/api';
import { signalAreas, signalCategories } from '../signals/_utils/categories';
import { categoryLabel, areaLabel } from '../signals/_utils/categoryLabel';
import { FilterSelect, type FilterOption } from '../signals/_components/FilterSelect';
import { SidebarCard, SidebarCardDivider, SidebarCardHeading, SidebarCardLink } from '../_components/SidebarCard';
import { SIGNAL_SET_KINDS, type SignalSetKind } from './setKinds';
import type { SetFacetFilters } from './setFilters';
import { hasSetFacetFilters, setDirectoryUrl } from './setFilters';
import styles from '../signals/signals.module.css';
import setStyles from './sets.module.css';

type DynamicPeriod = 'week' | 'month' | 'quarter' | 'year' | 'all-time';
type DynamicTop = 5 | 10 | 25;

const periods: readonly { id: DynamicPeriod; label: string }[] = [
    { id: 'week', label: 'This week' },
    { id: 'month', label: 'This month' },
    { id: 'quarter', label: 'This quarter' },
    { id: 'year', label: 'This year' },
    { id: 'all-time', label: 'All time' },
];
const topSizes: readonly DynamicTop[] = [5, 10, 25];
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

function technologyOptions(kind: 'languages' | 'frameworks', current: string | undefined): FilterOption[] {
    const options: FilterOption[] = [
        { value: 'all', label: kind === 'languages' ? 'All languages' : 'All frameworks' },
        ...catalogFacetOptions[kind].map((value) => ({ value, label: technologyLabel(value) })),
    ];
    if (current && !options.some((option) => option.value === current)) {
        options.push({ value: current, label: technologyLabel(current) });
    }
    return options;
}

/** Sidebar cards share the navigation and select patterns of the Signals catalog. */
export function SignalSetsDirectory({
    kind,
    filters,
    pageSize,
    children,
}: {
    kind: SignalSetKind;
    filters: SetFacetFilters;
    pageSize: PaginationPageSize;
    children: ReactNode;
}) {
    const router = useRouter();
    const [draft, setDraft] = useState<SetFacetFilters>(filters);
    const [isApplying, startTransition] = useTransition();
    const [period, setPeriod] = useState<DynamicPeriod>('month');
    const [topSize, setTopSize] = useState<DynamicTop>(10);

    useEffect(() => {
        setDraft(filters);
    }, [filters.category, filters.area, filters.languages, filters.frameworks]);

    const changed =
        draft.category !== filters.category ||
        draft.area !== filters.area ||
        draft.languages !== filters.languages ||
        draft.frameworks !== filters.frameworks;
    const canClear = hasSetFacetFilters(draft) || hasSetFacetFilters(filters);

    function updateFacet(key: keyof SetFacetFilters, value: string) {
        setDraft((current) => ({ ...current, [key]: value === 'all' ? undefined : value }));
    }

    function apply() {
        if (!changed || isApplying) return;
        startTransition(() => router.push(setDirectoryUrl(kind, draft, 1, pageSize)));
    }

    function clear() {
        if (!canClear || isApplying) return;
        setDraft({});
        if (hasSetFacetFilters(filters)) {
            startTransition(() => router.push(setDirectoryUrl(kind, {}, 1, pageSize)));
        }
    }

    return (
        <div className={styles.catalogLayout}>
            <aside className={styles.sidebar} aria-label="Signal set navigation">
                <SidebarCard>
                    <SidebarCardHeading>Signal Sets</SidebarCardHeading>
                    <SidebarCardDivider />
                    <nav className={setStyles.verticalOptions} aria-label="Signal set types">
                        {SIGNAL_SET_KINDS.map((option) => (
                            <SidebarCardLink
                                key={option.value}
                                href={setDirectoryUrl(option.value, filters, 1, pageSize)}
                                active={kind === option.value}
                            >
                                {option.label}
                            </SidebarCardLink>
                        ))}
                    </nav>
                </SidebarCard>
                <SidebarCard>
                    <SidebarCardHeading>Dynamic</SidebarCardHeading>
                    <SidebarCardDivider />
                    <div className={setStyles.verticalOptions} role="group" aria-label="Dynamic time window">
                        {periods.map((option) => (
                            <button
                                key={option.id}
                                type="button"
                                className={setStyles.dynamicOption}
                                aria-pressed={period === option.id}
                                onClick={() => setPeriod(option.id)}
                            >
                                {option.label}
                            </button>
                        ))}
                    </div>
                    <SidebarCardDivider />
                    <div className={setStyles.verticalOptions} role="group" aria-label="Dynamic top percentage">
                        {topSizes.map((size) => (
                            <button
                                key={size}
                                type="button"
                                className={setStyles.dynamicOption}
                                aria-pressed={topSize === size}
                                onClick={() => setTopSize(size)}
                            >
                                Top {size}%
                            </button>
                        ))}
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
                        onChange={(value) => updateFacet('category', value)}
                    />
                    <FilterSelect
                        label="Review area"
                        value={draft.area ?? 'all'}
                        options={[
                            { value: 'all', label: 'All areas' },
                            ...signalAreas.map((value) => ({ value, label: areaLabel(value) })),
                        ]}
                        onChange={(value) => updateFacet('area', value)}
                    />
                    <FilterSelect
                        label="Language"
                        value={draft.languages ?? 'all'}
                        options={technologyOptions('languages', draft.languages)}
                        onChange={(value) => updateFacet('languages', value)}
                    />
                    <FilterSelect
                        label="Framework"
                        value={draft.frameworks ?? 'all'}
                        options={technologyOptions('frameworks', draft.frameworks)}
                        onChange={(value) => updateFacet('frameworks', value)}
                    />
                    <div className={setStyles.filterActions}>
                        <button
                            type="button"
                            className={styles.applyFilters}
                            disabled={!changed || isApplying}
                            onClick={apply}
                        >
                            {isApplying ? 'Applying…' : 'Apply filters'}
                        </button>
                        <button
                            type="button"
                            className={styles.clearFilters}
                            disabled={!canClear || isApplying}
                            onClick={clear}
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
