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
import { SignalPagination } from '../signals/_components/SignalPagination';
import { categoryLabel, areaLabel } from '../signals/_utils/categoryLabel';
import styles from '../signals/signals.module.css';
import setStyles from './sets.module.css';

type Props = {
    page: number;
    pageSize: PaginationPageSize;
    kind: SignalSetKind;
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

/** The unfiltered catalog remains server-paginated. Type selection temporarily reads
 * all bounded API pages on the client, then filters BEFORE slicing page numbers.
 * This workaround can be removed when the backend has a canonical set type. */
export function SignalSetsList({ page, pageSize, kind }: Props) {
    const router = useRouter();
    const byType = kind !== 'all';
    const listing = useListSignalSets(
        { placeholderData: keepPreviousData, enabled: !byType },
        { limit: pageSize, page },
    );
    const fullPageSize = PAGINATION_PAGE_SIZES[PAGINATION_PAGE_SIZES.length - 1];
    const firstFullPage = useQuery({
        ...publicQueryOptions.sets(undefined, { limit: fullPageSize, page: 1 }),
        enabled: byType,
    });
    const fullPageCount = firstFullPage.data ? Math.ceil(firstFullPage.data.totalCount / fullPageSize) : 0;
    const otherPages = useQueries({
        queries: Array.from({ length: Math.max(0, fullPageCount - 1) }, (_, index) => ({
            ...publicQueryOptions.sets(undefined, { limit: fullPageSize, page: index + 2 }),
            enabled: byType,
        })),
    });
    const fullyLoaded = firstFullPage.isSuccess && otherPages.every((result) => result.isSuccess);
    const allSets = [
        ...(firstFullPage.data?.sets ?? []),
        ...otherPages.flatMap((result) => result.data?.sets ?? []),
    ];
    const matching = fullyLoaded ? allSets.filter((set) => signalSetKind(set.slug) === kind) : [];
    const sets = byType ? matching.slice((page - 1) * pageSize, page * pageSize) : listing.sets;
    const totalCount = byType ? (fullyLoaded ? matching.length : null) : listing.totalCount;
    const error = byType
        ? (firstFullPage.error ?? otherPages.find((result) => result.isError)?.error)
        : listing.listSignalSets.error;
    const isPending = byType ? !fullyLoaded && !error : listing.listSignalSets.isPending;
    const isFetching = byType
        ? firstFullPage.isFetching || otherPages.some((result) => result.isFetching)
        : listing.listSignalSets.isFetching;
    const totalPages = totalCount === null ? null : Math.ceil(totalCount / pageSize);
    const pageUrl = useCallback(
        (nextPage: number, nextPageSize: PaginationPageSize = pageSize) => {
            const params = new URLSearchParams({ page: String(nextPage), pageSize: String(nextPageSize) });
            if (kind !== 'all') params.set('kind', kind);
            return '/sets?' + params;
        },
        [pageSize, kind],
    );

    useEffect(() => {
        if (totalPages !== null && page > Math.max(1, totalPages)) {
            router.replace(pageUrl(Math.max(1, totalPages)));
        }
    }, [page, totalPages, pageUrl, router]);

    function retry() {
        if (!byType) {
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
                    : byType
                      ? 'No signal sets match this type yet.'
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
