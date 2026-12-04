'use client';

import { useCallback, useEffect } from 'react';
import Link from 'next/link';
import { keepPreviousData, useQueries, useQuery } from '@tanstack/react-query';
import { publicQueryOptions } from '@iron-bro/api-hooks/query-options';
import { useRouter } from 'next/navigation';
import { useListSignalSets } from '@iron-bro/api-hooks/endpoints/visitor';
import { PAGINATION_PAGE_SIZES } from '@iron-bro/contracts/api';
import type { PaginationPageSize } from '@iron-bro/contracts/api';
import { signalSetKind, type SignalSetKind } from './setKinds';
import type { SetFacetFilters } from './setFilters';
import { hasSetFacetFilters, matchesSetFacets, setDirectoryUrl } from './setFilters';
import { SignalPagination } from '../signals/_components/SignalPagination';
import { categoryLabel, areaLabel } from '../signals/_utils/categoryLabel';
import styles from '../signals/signals.module.css';
import setStyles from './sets.module.css';

type Props = {
    page: number;
    pageSize: PaginationPageSize;
    kind: SignalSetKind;
    filters: SetFacetFilters;
};

function CoverageFacet({ label, values }: { label: string; values: readonly string[] }) {
    if (!values.length) return null;
    const visible = values.slice(0, 5);
    const remaining = values.slice(5);
    return (
        <div className={setStyles.facet}>
            <dt>{label}</dt>
            <dd>
                {visible.map((value) => (
                    <span className={setStyles.tag} key={value}>
                        {value}
                    </span>
                ))}
                {remaining.length > 0 && (
                    <span className={setStyles.more} title={remaining.join(', ')} aria-label={remaining.join(', ')}>
                        +{remaining.length} more
                    </span>
                )}
            </dd>
        </div>
    );
}

/** Filtered views temporarily load all bounded API pages and apply coverage predicates
 * before pagination. Unfiltered views still use the existing server pagination. */
export function SignalSetsList({ page, pageSize, kind, filters }: Props) {
    const router = useRouter();
    const byFilter = kind !== 'all' || hasSetFacetFilters(filters);
    const listing = useListSignalSets(
        { placeholderData: keepPreviousData, enabled: !byFilter },
        { limit: pageSize, page },
    );
    const fullPageSize = PAGINATION_PAGE_SIZES[PAGINATION_PAGE_SIZES.length - 1];
    const firstFullPage = useQuery({
        ...publicQueryOptions.sets(undefined, { limit: fullPageSize, page: 1 }),
        enabled: byFilter,
    });
    const fullPageCount = firstFullPage.data ? Math.ceil(firstFullPage.data.totalCount / fullPageSize) : 0;
    const otherPages = useQueries({
        queries: Array.from({ length: Math.max(0, fullPageCount - 1) }, (_, index) => ({
            ...publicQueryOptions.sets(undefined, { limit: fullPageSize, page: index + 2 }),
            enabled: byFilter,
        })),
    });
    const fullyLoaded = firstFullPage.isSuccess && otherPages.every((result) => result.isSuccess);
    const allSets = [...(firstFullPage.data?.sets ?? []), ...otherPages.flatMap((result) => result.data?.sets ?? [])];
    const matching = fullyLoaded
        ? allSets.filter(
              (set) => (kind === 'all' || signalSetKind(set.slug) === kind) && matchesSetFacets(set, filters),
          )
        : [];
    const sets = byFilter ? matching.slice((page - 1) * pageSize, page * pageSize) : listing.sets;
    const totalCount = byFilter ? (fullyLoaded ? matching.length : null) : listing.totalCount;
    const error = byFilter
        ? (firstFullPage.error ?? otherPages.find((result) => result.isError)?.error)
        : listing.listSignalSets.error;
    const isPending = byFilter ? !fullyLoaded && !error : listing.listSignalSets.isPending;
    const isFetching = byFilter
        ? firstFullPage.isFetching || otherPages.some((result) => result.isFetching)
        : listing.listSignalSets.isFetching;
    const totalPages = totalCount === null ? null : Math.ceil(totalCount / pageSize);
    const pageUrl = useCallback(
        (nextPage: number, nextPageSize: PaginationPageSize = pageSize) =>
            setDirectoryUrl(kind, filters, nextPage, nextPageSize),
        [pageSize, kind, filters],
    );

    useEffect(() => {
        if (totalPages !== null && page > Math.max(1, totalPages)) {
            router.replace(pageUrl(Math.max(1, totalPages)));
        }
    }, [page, totalPages, pageUrl, router]);

    function retry() {
        if (!byFilter) {
            void listing.listSignalSets.refetch();
            return;
        }
        const failedPage = otherPages.find((result) => result.isError);
        if (failedPage) void failedPage.refetch();
        else void firstFullPage.refetch();
    }

    if (isPending)
        return (
            <p className={styles.state} role="status">
                Loading signal sets…
            </p>
        );
    if (error)
        return (
            <div className={styles.state} role="alert">
                <strong>Could not load signal sets</strong>
                <p>{error.message}</p>
                <button type="button" onClick={retry}>
                    Retry
                </button>
            </div>
        );
    if (!sets.length)
        return (
            <p className={styles.state} role="status">
                {totalCount
                    ? 'No signal sets on this page.'
                    : byFilter
                      ? 'No signal sets match these filters yet.'
                      : 'No curated sets have been published yet.'}
            </p>
        );

    return (
        <section aria-label="Published signal sets" aria-busy={isFetching}>
            <div className={styles.signalList}>
                {sets.map((set) => (
                    <Link
                        className={[styles.signalCard, setStyles.card].join(' ')}
                        key={set.id}
                        href={'/sets/' + encodeURIComponent(set.id)}
                        aria-label={'Explore signal set: ' + set.name}
                    >
                        <h3>{set.name}</h3>
                        <p>{set.description ?? 'A curated selection of engineering review signals.'}</p>
                        <span className={setStyles.count}>
                            {set.signalCount} {set.signalCount === 1 ? 'signal' : 'signals'}
                        </span>
                        <dl className={setStyles.coverage}>
                            <CoverageFacet label="Review areas" values={set.areas.map(areaLabel)} />
                            <CoverageFacet label="Categories" values={set.categories.map(categoryLabel)} />
                            <CoverageFacet label="Languages" values={set.languages} />
                            <CoverageFacet label="Frameworks" values={set.frameworks} />
                            <CoverageFacet label="Architecture" values={set.architectureStyles} />
                            <CoverageFacet label="Runtimes" values={set.runtimes} />
                            <CoverageFacet label="Ecosystems" values={set.ecosystems} />
                            <CoverageFacet label="Tools" values={set.tools} />
                            <CoverageFacet label="Agent environments" values={set.agentEnvironments} />
                        </dl>
                    </Link>
                ))}
            </div>
            {totalPages !== null && totalCount !== null && totalCount > 0 && (
                <SignalPagination
                    currentPage={page}
                    totalPages={totalPages}
                    pageSize={pageSize}
                    hasNextPage={page < totalPages}
                    isFetching={isFetching}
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
