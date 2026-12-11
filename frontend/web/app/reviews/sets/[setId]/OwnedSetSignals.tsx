'use client';

import { useRouter } from 'next/navigation';
import type { OwnedSignalSetSignals_Output, PaginationPageSize } from '@iron-bro/contracts/api';
import { SignalList } from '../../../signals/_components/SignalList';
import { SignalPagination } from '../../../signals/_components/SignalPagination';

export function OwnedSetSignals({
    name,
    setId,
    signals,
    totalCount,
    page,
    pageSize,
    canAddToSet = false,
    basePath,
}: {
    name: string;
    setId: string;
    signals: OwnedSignalSetSignals_Output['signals'];
    totalCount: number;
    page: number;
    pageSize: PaginationPageSize;
    canAddToSet?: boolean;
    basePath?: string;
}) {
    const router = useRouter();
    const totalPages = Math.ceil(totalCount / pageSize);
    const url = (nextPage: number, nextSize: number = pageSize) =>
        `${basePath ?? `/reviews/sets/${encodeURIComponent(setId)}`}?page=${nextPage}&pageSize=${nextSize}`;
    return (
        <SignalList
            selectionName={name}
            signals={signals}
            backQuery=""
            canAddToSet={canAddToSet}
            isPending={false}
            isError={false}
            isSuccess
            onRetry={() => router.refresh()}
            showPagination={totalPages > 1}
            pagination={
                totalPages > 1 ? (
                    <SignalPagination
                        currentPage={page}
                        totalPages={totalPages}
                        pageSize={pageSize}
                        hasNextPage={page < totalPages}
                        isFetching={false}
                        ariaLabel="Signal Set member pages"
                        pageSizeLabel="Signals per page"
                        onPageChange={(nextPage) => router.push(url(nextPage))}
                        onPageSizeChange={(nextSize) => router.push(url(1, nextSize))}
                    />
                ) : null
            }
        />
    );
}
