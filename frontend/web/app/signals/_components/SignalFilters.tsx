'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

import { catalogFacetOptions } from '@iron-bro/contracts/api';
import type { CatalogFacetKey } from '@iron-bro/contracts/api';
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
} from '../_utils/catalog';
import { signalsPageContent as copy } from '../../../content/signals.content';
import { FilterSelect, type FilterOption } from './FilterSelect';
import { SortCard } from './SortCard';
import { SidebarCard, SidebarCardDivider, SidebarCardHeading, SidebarCardLink } from '../../_components/SidebarCard';
import styles from '../signals.module.css';

type SignalFiltersProps = {
    filters: CatalogFilters;
    categories: readonly SignalCategory[];
    pageSize: CatalogPageSize;
    /** Keep the same filter sidebar within a signal-set detail route. */
    basePath?: string;
    fixedSetId?: string;
    sourceBook?: { slug: string; title: string };
};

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
    sourceBook,
}: SignalFiltersProps) {
    const router = useRouter();
    const [draftFilters, setDraftFilters] = useState<CatalogFilters>(filters);
    const [isApplying, startApplyTransition] = useTransition();
    const [showMore, setShowMore] = useState(additionalFacets.some(([key]) => Boolean(filters[key])));
    const hasFacetDraftChanges = !areCatalogFiltersEqual(
        catalogFacetSelection(draftFilters),
        catalogFacetSelection(filters),
    );
    const hasSortDraftChanges =
        (draftFilters.sortBy ?? 'weight') !== (filters.sortBy ?? 'weight') ||
        (draftFilters.sortOrder ?? 'desc') !== (filters.sortOrder ?? 'desc');
    // The set identity is not clearable, and Clear must preserve the applied sorting.
    const baseFacets: CatalogFilters = fixedSetId ? { setId: fixedSetId } : {};
    const canClearFilters =
        !areCatalogFiltersEqual(catalogFacetSelection(draftFilters), baseFacets) ||
        !areCatalogFiltersEqual(catalogFacetSelection(filters), baseFacets);

    function selectFilter(key: 'category' | 'area' | 'sortBy' | 'sortOrder' | CatalogFacetKey, value: string) {
        setDraftFilters((previous) => updateCatalogDraftFilter(previous, key, value));
    }

    function applyFilters() {
        if (!hasFacetDraftChanges || isApplying) return;
        startApplyTransition(() => {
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
        startApplyTransition(() => {
            router.push(appliedCatalogUrl(cleared, pageSize, basePath));
        });
    }

    function applySort() {
        if (!hasSortDraftChanges || isApplying) return;
        startApplyTransition(() => {
            router.push(appliedCatalogUrl(applyCatalogSortDraft(draftFilters, filters), pageSize, basePath));
        });
    }

    function facetDropdown(key: CatalogFacetKey, label: string) {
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
        // Retain valid URL-provided values even when they are absent from suggested values.
        if (selected && !options.some((option) => option.value === selected)) {
            options.push({ value: selected, label: facetLabel(selected) });
        }
        return (
            <FilterSelect
                key={key}
                label={label}
                value={selected ?? 'all'}
                options={options}
                onChange={(value) => selectFilter(key, value)}
            />
        );
    }

    return (
        <aside
            className={styles.sidebar}
            aria-label={sourceBook ? 'Signal set source and catalog filters' : copy.catalog.categoriesTitle}
        >
            {sourceBook && (
                <SidebarCard>
                    <SidebarCardHeading>Sourcebook</SidebarCardHeading>
                    <SidebarCardDivider />
                    <nav aria-label="Source book" className={styles.sourceBookLink}>
                        <SidebarCardLink href={`/library/${encodeURIComponent(sourceBook.slug)}`}>
                            {sourceBook.title}
                        </SidebarCardLink>
                    </nav>
                </SidebarCard>
            )}
            <SidebarCard>
                <SidebarCardHeading>{copy.catalog.categoriesTitle}</SidebarCardHeading>
                <SidebarCardDivider />
                <FilterSelect
                    label="Category"
                    value={draftFilters.category ?? 'all'}
                    options={[
                        { value: 'all', label: 'All categories' },
                        ...categories.map((item) => ({ value: item, label: categoryLabel(item) })),
                    ]}
                    onChange={(value) => selectFilter('category', value)}
                />
                <FilterSelect
                    label="Review area"
                    value={draftFilters.area ?? 'all'}
                    options={[
                        { value: 'all', label: 'All areas' },
                        ...signalAreas.map((item) => ({ value: item, label: areaLabel(item) })),
                    ]}
                    onChange={(value) => selectFilter('area', value)}
                />
                {facetDropdown('languages', 'Language')}
                {facetDropdown('frameworks', 'Framework')}
                {/* Semantic button for accessible keyboard activation; visually a plain text row. */}
                <button
                    type="button"
                    className={styles.moreFilters}
                    data-expanded={showMore}
                    onClick={() => setShowMore((previous) => !previous)}
                    aria-expanded={showMore}
                    aria-controls="extra-signal-filters"
                    aria-label={showMore ? 'Hide extra filters' : 'See more filters'}
                >
                    <span className={styles.moreFilterLabels} aria-hidden="true">
                        <span className={styles.moreLabelClosed}>See more filters</span>
                        <span className={styles.moreLabelOpen}>Hide extra filters</span>
                    </span>
                </button>
                <div
                    id="extra-signal-filters"
                    className={styles.extraFilters}
                    data-expanded={showMore}
                    aria-hidden={!showMore}
                    inert={!showMore}
                >
                    <div className={styles.extraFiltersInner}>
                        {additionalFacets.map(([key, label]) => facetDropdown(key, label))}
                    </div>
                </div>
            </SidebarCard>
            <SortCard
                sortBy={draftFilters.sortBy ?? 'weight'}
                sortOrder={draftFilters.sortOrder ?? 'desc'}
                onSortByChange={(value) => selectFilter('sortBy', value)}
                onSortOrderChange={(value) => selectFilter('sortOrder', value)}
                onApply={applySort}
                applyDisabled={!hasSortDraftChanges || isApplying}
            />
            <div className={styles.clearCard}>
                <button
                    type="button"
                    className={styles.applyFilters}
                    disabled={!hasFacetDraftChanges || isApplying}
                    onClick={applyFilters}
                >
                    {isApplying ? 'Applying…' : 'Apply'}
                </button>
                <button
                    type="button"
                    className={styles.clearFilters}
                    disabled={!canClearFilters || isApplying}
                    onClick={clearFilters}
                >
                    Clear
                </button>
            </div>
        </aside>
    );
}
