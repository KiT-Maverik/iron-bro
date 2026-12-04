'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { useListSignals } from '@iron-bro/api-hooks/endpoints/visitor/signals';
import { useListSignalSets } from '@iron-bro/api-hooks/endpoints/visitor';
import { catalogFacetOptions } from '@iron-bro/contracts/api';
import type { CatalogFacetKey } from '@iron-bro/contracts/api';
import type { SignalCategory } from '../_utils/categories';
import { signalAreas } from '../_utils/categories';
import { categoryLabel, areaLabel } from '../_utils/categoryLabel';
import type { CatalogFilters } from '../_utils/catalog';
import { signalsPageContent as copy } from '../../../content/signals.content';
import styles from '../signals.module.css';

import { CATALOG_PAGE_SIZE } from '../_utils/catalog';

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
    const selectionKind = setId ? 'SET' : category ? 'CATEGORY' : area ? 'AREA' : 'CATALOG';
    const selectionCode = (setId ?? category ?? area ?? 'ALL').toUpperCase();

    const {
        signals,
        nextCursor,
        listSignals: query,
    } = useListSignals({
        ...filters,
        limit: CATALOG_PAGE_SIZE,
        ...(cursor ? { cursor } : {}),
    });

    function selectFilter(key: 'category' | 'area' | CatalogFacetKey, value: string) {
        const query = new URLSearchParams(backQuery);
        if (value === 'all') {
            if (key === 'category') query.set(key, 'all');
            else query.delete(key);
        } else {
            query.set(key, value);
        }
        router.push('/signals?' + query.toString());
    }

    function facetDropdown(key: CatalogFacetKey, label: string) {
        return (
            <label className={styles.filterField} key={key}>
                <span>{label}</span>
                <select value={filters[key] ?? 'all'} onChange={(event) => selectFilter(key, event.target.value)}>
                    <option value="all">
                        All {label.toLowerCase()}
                        {label === 'Tools' ? '' : 's'}
                    </option>
                    {catalogFacetOptions[key].map((value) => (
                        <option key={value} value={value}>
                            {facetLabel(value)}
                        </option>
                    ))}
                </select>
            </label>
        );
    }

    return (
        <div className={styles.catalogLayout}>
            <aside className={styles.sidebar} aria-label={copy.catalog.categoriesTitle}>
                <div className={styles.sidebarHeader}>
                    <h2>{copy.catalog.categoriesTitle}</h2>
                </div>
                <div className={styles.filters}>
                    <label className={styles.filterField}>
                        <span>Category</span>
                        <select
                            value={category ?? 'all'}
                            onChange={(event) => selectFilter('category', event.target.value)}
                        >
                            <option value="all">All categories</option>
                            {categories.map((item) => (
                                <option value={item} key={item}>
                                    {categoryLabel(item)}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label className={styles.filterField}>
                        <span>Review area</span>
                        <select value={area ?? 'all'} onChange={(event) => selectFilter('area', event.target.value)}>
                            <option value="all">All areas</option>
                            {signalAreas.map((item) => (
                                <option key={item} value={item}>
                                    {areaLabel(item)}
                                </option>
                            ))}
                        </select>
                    </label>
                    {facetDropdown('languages', 'Language')}
                    {facetDropdown('frameworks', 'Framework')}
                    <button
                        type="button"
                        className={styles.moreFilters}
                        onClick={() => setShowMore((previous) => !previous)}
                        aria-expanded={showMore}
                    >
                        More filters <span aria-hidden="true">{showMore ? '−' : '+'}</span>
                    </button>
                    {showMore && additionalFacets.map(([key, label]) => facetDropdown(key, label))}
                </div>
            </aside>

            <section className={styles.results} aria-label={selectionName + ' signals'}>
                <div className={styles.resultsHeading}>
                    <div>
                        <span className={styles.eyebrow}>
                            {selectionKind} / {selectionCode}
                        </span>
                        <h2>{selectionName} Signals</h2>
                    </div>
                </div>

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
                                            {copy.catalog.openSignal} <span aria-hidden="true">↗</span>
                                        </span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                        <div className={styles.pagination}>
                            <button
                                type="button"
                                disabled={cursors.length === 1 || query.isFetching}
                                onClick={() => setCursors((previous) => previous.slice(0, -1))}
                            >
                                <span aria-hidden="true">←</span> {copy.catalog.previous}
                            </button>
                            <span aria-live="polite">
                                {copy.catalog.page} {cursors.length}
                            </span>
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
                    </>
                )}
                <p className={styles.footnote}>{copy.catalog.moreInfo}</p>
            </section>
        </div>
    );
}
