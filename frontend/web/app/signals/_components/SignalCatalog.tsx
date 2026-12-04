'use client';

import { useCallback, useEffect } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

import { useListSignals } from '@iron-bro/api-hooks/endpoints/visitor/signals';
import { publicQueryOptions } from '@iron-bro/api-hooks/query-options';
import type { SignalCategory } from '../_utils/categories';
import { categoryLabel, areaLabel } from '../_utils/categoryLabel';
import type { CatalogFilters, CatalogPagination, CatalogPageSize } from '../_utils/catalog';
import { catalogPageCount, catalogSearchQuery } from '../_utils/catalog';
import { SignalFilters } from './SignalFilters';
import { SignalList } from './SignalList';
import { SignalPagination } from './SignalPagination';
import styles from '../signals.module.css';

type Props = {
    filters: CatalogFilters;
    pagination: CatalogPagination;
    allCategories: boolean;
    backQuery: string;
    categories: readonly SignalCategory[];
};

/** The URL owns catalog pagination; API page numbers allow direct links without cursor history. */
export function SignalCatalog({ filters, pagination, allCategories, backQuery, categories }: Props) {
    const router = useRouter();
    const { page, pageSize } = pagination;
    const { category, area, setId } = filters;
    // Selected sets can be on any directory page; resolve by ID instead of the first page.
    const { data: selectedSet } = useQuery({ ...publicQueryOptions.set(setId ?? ''), enabled: Boolean(setId) });
    const selectionName = setId
        ? (selectedSet?.name ?? 'Selected set')
        : category
          ? categoryLabel(category)
          : area
            ? areaLabel(area)
            : 'All';

    const {
        signals,
        totalCount,
        listSignals: query,
    } = useListSignals({ ...filters, limit: pageSize, page }, { placeholderData: keepPreviousData });

    const totalPages = totalCount === null ? null : catalogPageCount(totalCount, pageSize);
    const filterKey = catalogSearchQuery(filters, allCategories);

    const pageUrl = useCallback(
        (nextPage: number, nextPageSize: CatalogPageSize = pageSize) =>
            '/signals?' + catalogSearchQuery(filters, allCategories, { page: nextPage, pageSize: nextPageSize }),
        [filters, allCategories, pageSize],
    );

    // A formerly valid deep link may exceed the last page after signals are removed.
    useEffect(() => {
        if (totalPages !== null && page > Math.max(1, totalPages)) {
            router.replace(pageUrl(Math.max(1, totalPages)));
        }
    }, [page, totalPages, router, pageUrl]);

    function changePage(nextPage: number) {
        if (nextPage < 1 || nextPage === page || (totalPages !== null && nextPage > Math.max(1, totalPages))) return;
        router.push(pageUrl(nextPage));
    }

    function changePageSize(nextPageSize: CatalogPageSize) {
        if (nextPageSize !== pageSize) router.push(pageUrl(1, nextPageSize));
    }

    return (
        <div className={styles.catalogLayout}>
            <SignalFilters key={filterKey} filters={filters} categories={categories} pageSize={pageSize} />
            <SignalList
                selectionName={selectionName}
                signals={signals}
                backQuery={backQuery}
                isPending={query.isPending}
                isError={query.isError}
                isSuccess={query.isSuccess}
                errorMessage={query.error?.message}
                onRetry={() => void query.refetch()}
                showPagination={totalPages !== null && totalPages > 1}
                pagination={
                    <SignalPagination
                        currentPage={page}
                        totalPages={totalPages}
                        pageSize={pageSize}
                        hasNextPage={totalPages === null ? false : page < totalPages}
                        isFetching={query.isFetching}
                        onPageChange={changePage}
                        onPageSizeChange={changePageSize}
                    />
                }
            />
        </div>
    );
}
