'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { useListSignals } from '@iron-bro/api-hooks/endpoints/visitor/signals';
import { useListSignalSets } from '@iron-bro/api-hooks/endpoints/visitor';
import { catalogFacetOptions } from '@iron-bro/contracts/api';
import type { CatalogFacetKey } from '@iron-bro/contracts/api';
import type { SignalCategory } from '../_utils/categories';
import { signalAreas } from '../_utils/categories';
import { categoryLabel, areaLabel } from '../_utils/categoryLabel';
import type { CatalogFilters, CatalogPageSize } from '../_utils/catalog';
import { signalsPageContent as copy } from '../../../content/signals.content';
import styles from '../signals.module.css';

import {
    CATALOG_PAGE_SIZE,
    CATALOG_PAGE_SIZES,
    catalogPageCount,
    hasActiveCatalogFilters,
    hasClearableCatalogFilters,
    areCatalogFiltersEqual,
    updateCatalogDraftFilter,
    appliedCatalogUrl,
} from '../_utils/catalog';

type FilterOption = { value: string; label: string };

type FilterSelectProps = {
    label: string;
    value: string;
    options: readonly FilterOption[];
    onChange: (value: string) => void;
};

/** Keep native select keyboard and screen-reader behavior, but style the visible control. */
function FilterSelect({ label, value, options, onChange }: FilterSelectProps) {
    return (
        <label className={styles.filterField}>
            <span>{label}</span>
            <span className={styles.selectShell}>
                <select value={value} onChange={(event) => onChange(event.target.value)}>
                    {options.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
                <svg aria-hidden="true" viewBox="0 0 24 24" focusable="false" className={styles.selectChevron}>
                    <path
                        d="m6 9 6 6 6-6"
                        stroke="currentColor"
                        strokeWidth="2"
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            </span>
        </label>
    );
}

type Props = {
    filters: CatalogFilters;
    backQuery: string;
    categories: readonly SignalCategory[];
};

const additionalFacets = [
    ['architectureStyles', 'Architecture style'],
    ['runtimes', 'Runtime'],
    ['ecosystems', 'Ecosystem'],
    ['tools', 'Tools'],
    ['agentEnvironments', 'Agent environment'],
] as const satisfies readonly (readonly [CatalogFacetKey, string])[];

const facetLabels: Partial<Record<string, string>> = {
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

export function SignalCatalog({ filters, backQuery, categories }: Props) {
    const router = useRouter();
    const [draftFilters, setDraftFilters] = useState<CatalogFilters>(filters);
    const [isApplying, startApplyTransition] = useTransition();
    const [pageSize, setPageSize] = useState<CatalogPageSize>(CATALOG_PAGE_SIZE);
    const [cursors, setCursors] = useState<(string | undefined)[]>([undefined]);
    const [showMore, setShowMore] = useState(additionalFacets.some(([key]) => Boolean(filters[key])));
    const cursor = cursors[cursors.length - 1];
    const { category, area, setId } = filters;
    const { sets } = useListSignalSets({ enabled: Boolean(setId) });
    const selectionName = setId
        ? (sets.find((set) => set.id === setId)?.name ?? 'Selected set')
        : category
          ? categoryLabel(category)
          : area
            ? areaLabel(area)
            : 'All';

    const {
        signals,
        nextCursor,
        totalCount,
        listSignals: query,
    } = useListSignals({
        ...filters,
        limit: pageSize,
        ...(cursor ? { cursor } : {}),
    });

    const totalPages = catalogPageCount(totalCount, pageSize);

    function changePageSize(value: CatalogPageSize) {
        setPageSize(value);
        setCursors([undefined]);
    }

    function selectFilter(key: 'category' | 'area' | CatalogFacetKey, value: string) {
        setDraftFilters((previous) => updateCatalogDraftFilter(previous, key, value));
    }

    function applyFilters() {
        if (!hasDraftChanges || isApplying) return;
        startApplyTransition(() => {
            router.push(appliedCatalogUrl(draftFilters));
        });
    }

    const canClearFilters = hasClearableCatalogFilters(draftFilters, filters);
    const hasDraftChanges = !areCatalogFiltersEqual(draftFilters, filters);

    function clearFilters() {
        if (!canClearFilters || isApplying) return;
        setDraftFilters({});
        // Clearing is an immediate applied action; Apply remains manual for dropdown changes.
        // No duplicate fetch is necessary when the currently applied list is already unfiltered.
        if (!hasActiveCatalogFilters(filters)) return;
        startApplyTransition(() => {
            router.push(appliedCatalogUrl({}));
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
        // The schema allows new technology values beyond the suggested list.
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
        <div className={styles.catalogLayout}>
            <aside className={styles.sidebar} aria-label={copy.catalog.categoriesTitle}>
                <div className={styles.filters}>
                    <h2 className={styles.sidebarHeading}>{copy.catalog.categoriesTitle}</h2>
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
                    {/* Visually a plain text row; a semantic button keeps keyboard activation. */}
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
                </div>
                <div className={styles.clearCard}>
                    <button
                        type="button"
                        className={styles.applyFilters}
                        disabled={!hasDraftChanges || isApplying}
                        onClick={applyFilters}
                    >
                        {isApplying ? 'Applying…' : 'Apply filters'}
                    </button>
                    <button
                        type="button"
                        className={styles.clearFilters}
                        disabled={!canClearFilters || isApplying}
                        onClick={clearFilters}
                    >
                        Clear filters
                    </button>
                </div>
            </aside>

            <section className={styles.results} aria-label={selectionName + ' signals'}>
                {query.isPending && (
                    <div className={styles.state} role="status">
                        {copy.catalog.listLoading}
                    </div>
                )}

                {query.isError && (
                    <div className={styles.state} role="alert">
                        <strong>{copy.catalog.listError}</strong>
                        <p>{query.error.message}</p>
                        <button type="button" onClick={() => void query.refetch()}>
                            {copy.catalog.retry}
                        </button>
                    </div>
                )}

                {query.isSuccess && signals.length === 0 && (
                    <div className={styles.state} role="status">
                        {copy.catalog.listEmpty}
                    </div>
                )}

                {query.isSuccess && signals.length > 0 && (
                    <>
                        <div className={styles.signalList}>
                            {signals.map((signal) => (
                                <Link
                                    className={styles.signalCard}
                                    href={'/signals/' + encodeURIComponent(signal.id) + '?' + backQuery}
                                    key={signal.id}
                                >
                                    <div className={styles.signalMeta}>
                                        <code>{signal.code}</code>
                                        <span>
                                            {signal.source === 'human'
                                                ? copy.detail.sourceLabels.human
                                                : copy.detail.sourceLabels.ai}{' '}
                                            / PROPOSED
                                        </span>
                                    </div>
                                    <h3>{signal.name}</h3>
                                    <p>{signal.summary}</p>
                                    <div className={styles.cardBottom}>
                                        <div className={styles.tags}>
                                            <span>{categoryLabel(signal.category)}</span>
                                            {signal.areas.map((item) => (
                                                <span key={item}>{areaLabel(item)}</span>
                                            ))}
                                        </div>
                                        <span className={styles.readSignal}>
                                            {copy.catalog.openSignal}
                                        </span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                        <nav className={styles.pagination} aria-label="Signal pages">
                            <div className={styles.paginationSide}>
                                <button
                                    type="button"
                                    disabled={cursors.length === 1 || query.isFetching}
                                    onClick={() => setCursors((previous) => previous.slice(0, -1))}
                                >
                                    <span aria-hidden="true">←</span> {copy.catalog.previous}
                                </button>
                                <span className={styles.paginationPlaceholder} aria-hidden="true" />
                            </div>
                            <span
                                className={styles.paginationPages}
                                aria-live="polite"
                                aria-label={`Page ${cursors.length} of ${totalPages}`}
                            >
                                <strong>{cursors.length}</strong>
                                <span aria-hidden="true">/</span>
                                <strong>{totalPages}</strong>
                            </span>
                            <div className={styles.paginationSideRight}>
                                <label className={styles.paginationLimit}>
                                    <select
                                        aria-label="Signals per page"
                                        value={pageSize}
                                        onChange={(event) => changePageSize(Number(event.target.value) as CatalogPageSize)}
                                    >
                                        {CATALOG_PAGE_SIZES.map((value) => (
                                            <option value={value} key={value}>
                                                {value}
                                            </option>
                                        ))}
                                    </select>
                                    <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
                                        <path
                                            d="m6 9 6 6 6-6"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            fill="none"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                </label>
                                <button
                                    type="button"
                                    disabled={!nextCursor || query.isFetching}
                                    onClick={() => {
                                        if (nextCursor) setCursors((previous) => [...previous, nextCursor]);
                                    }}
                                >
                                    {copy.catalog.next} <span aria-hidden="true">→</span>
                                </button>
                            </div>
                        </nav>
                    </>
                )}
            </section>
        </div>
    );
}
