'use client';

import { useState } from 'react';

import { useListSignals } from '@iron-bro/api-hooks/endpoints/visitor/signals';
import { useListSignalSets } from '@iron-bro/api-hooks/endpoints/visitor';
import type { SignalCategory } from '../_utils/categories';
import { categoryLabel, areaLabel } from '../_utils/categoryLabel';
import type { CatalogFilters, CatalogPageSize } from '../_utils/catalog';
import { CATALOG_PAGE_SIZE, catalogPageCount } from '../_utils/catalog';
import { SignalFilters } from './SignalFilters';
import { SignalList } from './SignalList';
import { SignalPagination } from './SignalPagination';
import styles from '../signals.module.css';

type Props = {
    filters: CatalogFilters;
    backQuery: string;
    categories: readonly SignalCategory[];
};

/** Coordinates the applied query and cursor history; presentation lives in child components. */
export function SignalCatalog({ filters, backQuery, categories }: Props) {
    const [pageSize, setPageSize] = useState<CatalogPageSize>(CATALOG_PAGE_SIZE);
    const [cursors, setCursors] = useState<(string | undefined)[]>([undefined]);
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

    function changePageSize(value: CatalogPageSize) {
        setPageSize(value);
        setCursors([undefined]);
    }

    function nextPage() {
        if (nextCursor) setCursors((previous) => [...previous, nextCursor]);
    }

    return (
        <div className={styles.catalogLayout}>
            <SignalFilters filters={filters} categories={categories} />
            <SignalList
                selectionName={selectionName}
                signals={signals}
                backQuery={backQuery}
                isPending={query.isPending}
                isError={query.isError}
                isSuccess={query.isSuccess}
                errorMessage={query.error?.message}
                onRetry={() => void query.refetch()}
                pagination={
                    <SignalPagination
                        currentPage={cursors.length}
                        totalPages={totalCount === null ? null : catalogPageCount(totalCount, pageSize)}
                        pageSize={pageSize}
                        hasNextPage={Boolean(nextCursor)}
                        isFetching={query.isFetching}
                        onPreviousPage={() => setCursors((previous) => previous.slice(0, -1))}
                        onNextPage={nextPage}
                        onPageSizeChange={changePageSize}
                    />
                }
            />
        </div>
    );
}
