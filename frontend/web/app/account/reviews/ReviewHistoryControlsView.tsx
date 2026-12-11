'use client';

import type { ReviewHistoryFilters } from './reviewHistoryQuery';
import { SortDirectionButton } from '../../_components/SortDirectionButton';

type ReviewControlsStyles = {
    controls: string;
    selectShell: string;
    selectPrefix: string;
    select: string;
    statusSelect: string;
    sortControls: string;
    sortSelect: string;
    direction: string;
    directionLabel: string;
    directionHidden: string;
};

/** Pure view keeps native option labels untouched and supports focused rendering tests. */
export function ReviewHistoryControlsView({
    selected,
    onChange,
    styles,
}: {
    selected: ReviewHistoryFilters;
    onChange: (next: Partial<ReviewHistoryFilters>) => void;
    styles: ReviewControlsStyles;
}) {
    return (
        <div className={styles.controls} aria-label="Review history controls">
            <label className={styles.selectShell}>
                <span className={styles.selectPrefix}>Show</span>
                <select
                    id="review-history-status"
                    className={[styles.select, styles.statusSelect].join(' ')}
                    value={selected.status}
                    onChange={(event) => onChange({ status: event.currentTarget.value as ReviewHistoryFilters['status'] })}
                >
                    <option value="all">All</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="open">Open</option>
                </select>
            </label>
            <div className={styles.sortControls}>
                <label className={styles.selectShell}>
                    <span className={styles.selectPrefix}>Sort by</span>
                    <select
                        id="review-history-sort"
                        className={[styles.select, styles.sortSelect].join(' ')}
                        value={selected.sortBy}
                        onChange={(event) => onChange({ sortBy: event.currentTarget.value as ReviewHistoryFilters['sortBy'] })}
                    >
                        <option value="created">Created</option>
                        <option value="name">Name</option>
                    </select>
                </label>
                <SortDirectionButton
                    order={selected.order}
                    onChange={(order) => onChange({ order })}
                    classes={{
                        button: styles.direction,
                        label: styles.directionLabel,
                        hidden: styles.directionHidden,
                    }}
                />
            </div>
        </div>
    );
}
