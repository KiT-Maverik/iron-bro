import { catalogSortFields, type CatalogSortBy, type CatalogSortOrder } from '@iron-bro/contracts/api';
import { SidebarCard, SidebarCardDivider, SidebarCardHeading } from '../../_components/SidebarCard';
import { FilterSelect } from './FilterSelect';
import styles from '../signals.module.css';
import { Button } from '../../_components/Button';

type ScoreSortBy = Exclude<CatalogSortBy, 'publishedAt'>;

type Props = {
    sortOrder: CatalogSortOrder;
    onSortOrderChange: (value: CatalogSortOrder) => void;
    onApply: () => void;
    applyDisabled: boolean;
    loading?: boolean;
} & (
    | { includePublishedAt: true; sortBy: CatalogSortBy; onSortByChange: (value: CatalogSortBy) => void }
    | { includePublishedAt?: false; sortBy: ScoreSortBy; onSortByChange: (value: ScoreSortBy) => void }
);

const sortLabels: Record<CatalogSortBy, string> = {
    publishedAt: 'Published at',
    weight: 'Weight',
    rating: 'Rating',
    performanceScore: 'Score',
    consensusScore: 'Consensus',
};

// Derive available options from the same runtime contract that validates API
// queries. An unbuilt local workspace must not advertise unsupported sorting.
const sortFields = catalogSortFields
    .filter((value) => value !== 'publishedAt')
    .map((value) => ({ value, label: sortLabels[value] }));
const publishedFields = catalogSortFields
    .filter((value) => value === 'publishedAt')
    .map((value) => ({ value, label: sortLabels[value] }));

/** One sorting sidebar card for Signals, Signal Sets, and an individual Signal Set. */
export function SortCard(props: Props) {
    const { sortBy, sortOrder, onSortOrderChange, onApply, applyDisabled, loading = false } = props;
    const includePublishedAt = props.includePublishedAt ?? false;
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
                        options={includePublishedAt ? [...publishedFields, ...sortFields] : sortFields}
                        onChange={(value) => {
                            if (value === 'publishedAt') {
                                if (props.includePublishedAt) props.onSortByChange(value);
                            } else {
                                props.onSortByChange(value as ScoreSortBy);
                            }
                        }}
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
                    loading={loading}
                    onClick={onApply}
                >
                    Apply
                </Button>
            </div>
        </SidebarCard>
    );
}
