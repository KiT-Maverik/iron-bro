import type { CatalogSortBy, CatalogSortOrder } from '@iron-bro/contracts/api';
import { SidebarCard, SidebarCardDivider, SidebarCardHeading } from '../../_components/SidebarCard';
import { FilterSelect } from './FilterSelect';
import styles from '../signals.module.css';
import { Button } from '../../_components/Button';

type Props = {
    sortBy: CatalogSortBy;
    sortOrder: CatalogSortOrder;
    onSortByChange: (value: CatalogSortBy) => void;
    onSortOrderChange: (value: CatalogSortOrder) => void;
    onApply: () => void;
    applyDisabled: boolean;
    includePublishedAt?: boolean;
};

const sortFields = [
    { value: 'weight', label: 'Weight' },
    { value: 'rating', label: 'Rating' },
    { value: 'performanceScore', label: 'Score' },
    { value: 'consensusScore', label: 'Consensus' },
] as const;

/** One sorting sidebar card for Signals, Signal Sets, and an individual Signal Set. */
export function SortCard({ sortBy, sortOrder, onSortByChange, onSortOrderChange, onApply, applyDisabled, includePublishedAt = false }: Props) {
    const nextDirection = sortOrder === 'asc' ? 'desc' : 'asc';
    const directionLabel = sortOrder === 'asc' ? 'ascending' : 'descending';
    const nextDirectionLabel = nextDirection === 'asc' ? 'ascending' : 'descending';

    return (
        <SidebarCard>
            <SidebarCardHeading>Sort</SidebarCardHeading>
            <SidebarCardDivider />
            <div className={styles.sortControls} role="group" aria-label="Sort results">
                <div className={styles.sortField}>
                    <FilterSelect
                        label="Sort by"
                        hideLabel
                        value={sortBy}
                        options={includePublishedAt ? [{ value: 'publishedAt', label: 'Published at' }, ...sortFields] : sortFields}
                        onChange={(value) => onSortByChange(value as CatalogSortBy)}
                    />
                </div>
                <button
                    type="button"
                    className={styles.sortDirectionButton}
                    aria-label={`Sort direction: ${directionLabel}. Switch to ${nextDirectionLabel}`}
                    onClick={() => onSortOrderChange(nextDirection)}
                >
                    <span className={styles.sortDirectionLabel} aria-hidden="true">
                        <span className={sortOrder === 'asc' ? styles.sortDirectionHidden : undefined}>DESC</span>
                        {sortOrder === 'asc' && <span>ASC</span>}
                    </span>
                </button>
            </div>
            <div className={styles.sortActions}>
                <Button
                    variant="primary"
                    type="button"
                    className={styles.applyFilters}
                    disabled={applyDisabled}
                    onClick={onApply}
                >
                    Apply
                </Button>
            </div>
        </SidebarCard>
    );
}
