import { useEffect, useRef } from 'react';
import type { MouseEvent } from 'react';
import { CATALOG_PAGE_SIZES } from '../_utils/catalog';
import styles from '../signals.module.css';

type SignalPaginationProps<PageSize extends number> = {
    currentPage: number;
    totalPages: number | null;
    pageSize: PageSize;
    pageSizeOptions?: readonly number[];
    hasNextPage: boolean;
    isFetching: boolean;
    onPageChange: (page: number) => void;
    onPageSizeChange: (pageSize: PageSize) => void;
    ariaLabel?: string;
    pageSizeLabel?: string;
};

/** Presentation-only navigation with five numbered neighbors on each side. */
export function SignalPagination<PageSize extends number>({
    currentPage,
    totalPages,
    pageSize,
    pageSizeOptions = CATALOG_PAGE_SIZES,
    hasNextPage,
    isFetching,
    onPageChange,
    onPageSizeChange,
    ariaLabel = 'Signal pages',
    pageSizeLabel = 'Signals per page',
}: SignalPaginationProps<PageSize>) {
    const firstVisible = Math.max(1, currentPage - 5);
    const lastVisible = totalPages === null ? currentPage : Math.min(totalPages, currentPage + 5);
    const pages = Array.from(
        { length: Math.max(0, lastVisible - firstVisible + 1) },
        (_, index) => firstVisible + index,
    );
    const atFirst = currentPage <= 1;
    const atLast = !hasNextPage;
    const navigationRef = useRef<HTMLDivElement>(null);
    const pendingKeyboardFocus = useRef<number | null>(null);

    // Numbered buttons may leave the ±5 window. Restore keyboard focus to
    // the new current page without changing focus after ordinary mouse clicks.
    useEffect(() => {
        if (pendingKeyboardFocus.current !== currentPage) return;
        pendingKeyboardFocus.current = null;
        navigationRef.current?.querySelector<HTMLButtonElement>('button[aria-current="page"]')?.focus();
    }, [currentPage]);

    function goToPage(nextPage: number, event: MouseEvent<HTMLButtonElement>) {
        if (event.detail === 0) pendingKeyboardFocus.current = nextPage;
        onPageChange(nextPage);
    }

    return (
        <nav className={styles.pagination} aria-label={ariaLabel} aria-busy={isFetching}>
            <div className={styles.paginationLeading}>
                <button
                    type="button"
                    className={styles.paginationIconButton}
                    aria-label="First page"
                    title="First page"
                    disabled={atFirst}
                    onClick={(event) => goToPage(1, event)}
                >
                    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                        <path d="M3 4h2v16H3zM13 5l-8 7 8 7V5zm8 0-8 7 8 7V5z" fill="currentColor" />
                    </svg>
                </button>
                <button
                    type="button"
                    className={styles.paginationIconButton}
                    aria-label="Previous page"
                    title="Previous page"
                    disabled={atFirst}
                    onClick={(event) => goToPage(currentPage - 1, event)}
                >
                    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                        <path d="M18 4 6 12l12 8V4z" fill="currentColor" />
                    </svg>
                </button>
                <span className={styles.paginationLimitSpacer} aria-hidden="true" />
            </div>
            <div ref={navigationRef} className={styles.paginationPageNumbers}>
                {firstVisible > 1 && (
                    <span className={styles.paginationEllipsis} aria-hidden="true">
                        …
                    </span>
                )}
                {pages.map((number) => (
                    <button
                        key={number}
                        type="button"
                        className={styles.paginationNumber}
                        aria-label={`Page ${number}`}
                        aria-current={number === currentPage ? 'page' : undefined}
                        onClick={(event) => goToPage(number, event)}
                    >
                        {number}
                    </button>
                ))}
                {totalPages !== null && lastVisible < totalPages && (
                    <span className={styles.paginationEllipsis} aria-hidden="true">
                        …
                    </span>
                )}
            </div>
            <div className={styles.paginationTrailing}>
                <label className={styles.paginationLimit}>
                    <select
                        aria-label={pageSizeLabel}
                        value={pageSize}
                        onChange={(event) => onPageSizeChange(Number(event.target.value) as PageSize)}
                    >
                        {pageSizeOptions.map((value) => (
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
                    className={styles.paginationIconButton}
                    aria-label="Next page"
                    title="Next page"
                    disabled={atLast}
                    onClick={(event) => goToPage(currentPage + 1, event)}
                >
                    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                        <path d="m6 4 12 8-12 8V4z" fill="currentColor" />
                    </svg>
                </button>
                <button
                    type="button"
                    className={styles.paginationIconButton}
                    aria-label="Last page"
                    title="Last page"
                    disabled={totalPages === null || atLast}
                    onClick={(event) => totalPages !== null && goToPage(totalPages, event)}
                >
                    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                        <path d="M19 4h2v16h-2zM3 5l8 7-8 7V5zm8 0 8 7-8 7V5z" fill="currentColor" />
                    </svg>
                </button>
            </div>
        </nav>
    );
}
