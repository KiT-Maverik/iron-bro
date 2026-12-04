import { CATALOG_PAGE_SIZES } from '../_utils/catalog';
import type { CatalogPageSize } from '../_utils/catalog';
import { signalsPageContent as copy } from '../../../content/signals.content';
import styles from '../signals.module.css';

type SignalPaginationProps = {
    currentPage: number;
    totalPages: number;
    pageSize: CatalogPageSize;
    hasNextPage: boolean;
    isFetching: boolean;
    onPreviousPage: () => void;
    onNextPage: () => void;
    onPageSizeChange: (pageSize: CatalogPageSize) => void;
};

/** Pagination controls only; the catalog owns cursor history and query inputs. */
export function SignalPagination({
    currentPage,
    totalPages,
    pageSize,
    hasNextPage,
    isFetching,
    onPreviousPage,
    onNextPage,
    onPageSizeChange,
}: SignalPaginationProps) {
    return (
        <nav className={styles.pagination} aria-label="Signal pages">
            <div className={styles.paginationSide}>
                <button
                    type="button"
                    disabled={currentPage === 1 || isFetching}
                    onClick={onPreviousPage}
                >
                    <span aria-hidden="true">←</span> {copy.catalog.previous}
                </button>
                <span className={styles.paginationPlaceholder} aria-hidden="true" />
            </div>
            <span
                className={styles.paginationPages}
                aria-live="polite"
                aria-label={`Page ${currentPage} of ${totalPages}`}
            >
                <strong>{currentPage}</strong>
                <span aria-hidden="true">/</span>
                <strong>{totalPages}</strong>
            </span>
            <div className={styles.paginationSideRight}>
                <label className={styles.paginationLimit}>
                    <select
                        aria-label="Signals per page"
                        value={pageSize}
                        onChange={(event) =>
                            onPageSizeChange(Number(event.target.value) as CatalogPageSize)
                        }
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
                    disabled={!hasNextPage || isFetching}
                    onClick={onNextPage}
                >
                    {copy.catalog.next} <span aria-hidden="true">→</span>
                </button>
            </div>
        </nav>
    );
}
