import { CATALOG_PAGE_SIZES } from '../_utils/catalog';
import type { CatalogPageSize } from '../_utils/catalog';
import styles from '../signals.module.css';

type SignalPaginationProps = {
    currentPage: number;
    totalPages: number | null;
    pageSize: CatalogPageSize;
    hasNextPage: boolean;
    isFetching: boolean;
    onPageChange: (page: number) => void;
    onPageSizeChange: (pageSize: CatalogPageSize) => void;
};

/** Presentation-only navigation with five numbered neighbors on each side. */
export function SignalPagination({
    currentPage,
    totalPages,
    pageSize,
    hasNextPage,
    isFetching,
    onPageChange,
    onPageSizeChange,
}: SignalPaginationProps) {
    const firstVisible = Math.max(1, currentPage - 5);
    const lastVisible = totalPages === null ? currentPage : Math.min(totalPages, currentPage + 5);
    const pages = Array.from({ length: Math.max(0, lastVisible - firstVisible + 1) }, (_, index) => firstVisible + index);
    const atFirst = currentPage <= 1 || isFetching;
    const atLast = !hasNextPage || isFetching;

    return (
        <nav className={styles.pagination} aria-label="Signal pages">
            <div className={styles.paginationNavigation}>
                <button
                    type="button"
                    className={styles.paginationIconButton}
                    aria-label="First page"
                    title="First page"
                    disabled={atFirst}
                    onClick={() => onPageChange(1)}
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
                    onClick={() => onPageChange(currentPage - 1)}
                >
                    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                        <path d="M18 4 6 12l12 8V4z" fill="currentColor" />
                    </svg>
                </button>
                <div className={styles.paginationPageNumbers}>
                    {firstVisible > 1 && (
                        <span className={styles.paginationEllipsis} aria-hidden="true">…</span>
                    )}
                    {pages.map((number) => (
                        <button
                            key={number}
                            type="button"
                            className={styles.paginationNumber}
                            aria-label={`Page ${number}`}
                            aria-current={number === currentPage ? 'page' : undefined}
                            disabled={isFetching}
                            onClick={() => onPageChange(number)}
                        >
                            {number}
                        </button>
                    ))}
                    {totalPages !== null && lastVisible < totalPages && (
                        <span className={styles.paginationEllipsis} aria-hidden="true">…</span>
                    )}
                </div>
                <button
                    type="button"
                    className={styles.paginationIconButton}
                    aria-label="Next page"
                    title="Next page"
                    disabled={atLast}
                    onClick={() => onPageChange(currentPage + 1)}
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
                    onClick={() => totalPages !== null && onPageChange(totalPages)}
                >
                    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                        <path d="M19 4h2v16h-2zM3 5l8 7-8 7V5zm8 0 8 7-8 7V5z" fill="currentColor" />
                    </svg>
                </button>
            </div>
            <label className={styles.paginationLimit}>
                <select
                    aria-label="Signals per page"
                    value={pageSize}
                    disabled={isFetching}
                    onChange={(event) => onPageSizeChange(Number(event.target.value) as CatalogPageSize)}
                >
                    {CATALOG_PAGE_SIZES.map((value) => (
                        <option value={value} key={value}>{value}</option>
                    ))}
                </select>
                <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
                    <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </label>
        </nav>
    );
}
