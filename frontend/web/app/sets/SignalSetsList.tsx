'use client';

import { useCallback, useEffect } from 'react';
import Link from 'next/link';
import { keepPreviousData } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useListSignalSets } from '@iron-bro/api-hooks/endpoints/visitor';
import type { PaginationPageSize } from '@iron-bro/contracts/api';
import type { SignalSetDirectoryFilters } from './setTypes';
import { EmptyState } from '../_components/EmptyState';
import { SignalPagination } from '../signals/_components/SignalPagination';
import { CardMetrics } from '../signals/_components/CardMetrics';
import { categoryLabel, areaLabel } from '../signals/_utils/categoryLabel';
import styles from '../signals/signals.module.css';
import setStyles from './sets.module.css';

type Props = {
    page: number;
    pageSize: PaginationPageSize;
    filters: SignalSetDirectoryFilters;
};

function CoverageFacet({ label, values }: { label: string; values: readonly string[] }) {
    if (!values.length) return null;
    return (
        <div className={setStyles.facet} role="group" aria-label={label}>
            <div className={setStyles.facetTags} title={values.join(', ')}>
                {values.map((value) => (
                    <span className={setStyles.tag} key={value}>
                        {value}
                    </span>
                ))}
            </div>
        </div>
    );
}

/** Bounded directory: the URL controls pages and each card links to its set detail. */
export function SignalSetsList({ page, pageSize, filters }: Props) {
    const router = useRouter();
    const {
        sets,
        totalCount,
        listSignalSets: query,
    } = useListSignalSets({ placeholderData: keepPreviousData }, { limit: pageSize, page, ...filters });

    const totalPages = totalCount === null ? null : Math.ceil(totalCount / pageSize);
    const { type, category, area, languages, frameworks, sortBy, sortOrder } = filters;
    const pageUrl = useCallback(
        (nextPage: number, nextPageSize: PaginationPageSize = pageSize) => {
            const params = new URLSearchParams({ page: String(nextPage), pageSize: String(nextPageSize) });
            for (const [key, value] of Object.entries({
                type,
                category,
                area,
                languages,
                frameworks,
                sortBy,
                sortOrder,
            })) {
                if (value !== undefined) params.set(key, value);
            }
            return '/sets?' + params;
        },
        [pageSize, type, category, area, languages, frameworks, sortBy, sortOrder],
    );

    useEffect(() => {
        if (totalPages !== null && page > Math.max(1, totalPages)) {
            router.replace(pageUrl(Math.max(1, totalPages)));
        }
    }, [page, totalPages, pageUrl, router]);

    if (query.isPending)
        return (
            <p className={styles.state} role="status">
                Loading signal sets…
            </p>
        );
    if (query.isError)
        return (
            <div className={styles.state} role="alert">
                <strong>Could not load signal sets</strong>
                <p>{query.error.message}</p>
                <button type="button" onClick={() => void query.refetch()}>
                    Retry
                </button>
            </div>
        );
    const hasActiveFilters = [type, category, area, languages, frameworks].some((value) => value !== undefined);
    if (!sets.length)
        return (
            <EmptyState
                message={
                    totalCount
                        ? 'No signal sets on this page.'
                        : hasActiveFilters
                          ? 'No signal sets match these filters.'
                          : 'No curated sets have been published yet.'
                }
            />
        );

    return (
        <section aria-label="Published signal sets" aria-busy={query.isFetching}>
            <div className={styles.signalList}>
                {sets.map((set) => (
                    <article className={[styles.signalCard, setStyles.card].join(' ')} key={set.id}>
                        <Link
                            className={styles.cardPrimaryLink}
                            href={'/sets/' + encodeURIComponent(set.slug)}
                            aria-label={'Explore signal set: ' + set.name}
                        >
                            <span className={styles.visuallyHidden}>Explore signal set</span>
                        </Link>
                        <div className={setStyles.cardHeader}>
                            <h3>{set.name}</h3>
                            <CardMetrics
                                performance={set.performance}
                                signalCount={set.signalCount}
                                signalCountHref={'/sets/' + encodeURIComponent(set.slug)}
                            />
                        </div>
                        <p>{set.description ?? 'A curated selection of engineering review signals.'}</p>
                        <div className={setStyles.coverage}>
                            <CoverageFacet label="Categories" values={set.categories.map(categoryLabel)} />
                            <CoverageFacet label="Review areas" values={set.areas.map(areaLabel)} />
                        </div>
                    </article>
                ))}
            </div>
            {totalPages !== null && totalCount !== null && totalCount > 0 && (
                <SignalPagination
                    currentPage={page}
                    totalPages={totalPages}
                    pageSize={pageSize}
                    hasNextPage={page < totalPages}
                    isFetching={query.isFetching}
                    ariaLabel="Signal set pages"
                    pageSizeLabel="Signal sets per page"
                    onPageChange={(nextPage) => {
                        if (nextPage >= 1 && nextPage <= totalPages && nextPage !== page) {
                            router.push(pageUrl(nextPage));
                        }
                    }}
                    onPageSizeChange={(nextPageSize) => {
                        if (nextPageSize !== pageSize) router.push(pageUrl(1, nextPageSize));
                    }}
                />
            )}
        </section>
    );
}
