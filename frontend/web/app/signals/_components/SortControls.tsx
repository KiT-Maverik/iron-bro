import type { CatalogSortBy, CatalogSortOrder } from '@iron-bro/contracts/api';
import { FilterSelect } from './FilterSelect';
import styles from '../signals.module.css';

type Props = {
    sortBy: CatalogSortBy;
    sortOrder: CatalogSortOrder;
    onSortByChange: (value: CatalogSortBy) => void;
    onSortOrderChange: (value: CatalogSortOrder) => void;
};

const sortFields = [
    { value: 'weight', label: 'Weight' },
    { value: 'rating', label: 'Rating' },
    { value: 'performanceScore', label: 'Score' },
] as const;

/** Reused by the Signals catalog, Signal Sets directory, and an individual set's catalog. */
export function SortControls({ sortBy, sortOrder, onSortByChange, onSortOrderChange }: Props) {
    const nextDirection = sortOrder === 'asc' ? 'desc' : 'asc';
    const directionLabel = sortOrder === 'asc' ? 'ascending' : 'descending';
    const nextDirectionLabel = nextDirection === 'asc' ? 'ascending' : 'descending';

    return (
        <div className={styles.sortControls} role="group" aria-label="Sort results">
            <div className={styles.sortField}>
                <FilterSelect
                    label="Sort by"
                    hideLabel
                    value={sortBy}
                    options={sortFields}
                    onChange={(value) => onSortByChange(value as CatalogSortBy)}
                />
            </div>
            <button
                type="button"
                className={styles.sortDirectionButton}
                aria-label={`Sort direction: ${directionLabel}. Switch to ${nextDirectionLabel}`}
                onClick={() => onSortOrderChange(nextDirection)}
            >
                {sortOrder.toUpperCase()}
            </button>
        </div>
    );
}
