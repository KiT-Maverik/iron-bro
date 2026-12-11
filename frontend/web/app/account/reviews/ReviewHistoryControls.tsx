'use client';

import { useRouter } from 'next/navigation';
import { useOptimistic, useTransition } from 'react';
import type { ReviewHistoryFilters } from './reviewHistoryQuery';
import { reviewHistoryHref } from './reviewHistoryQuery';
import { SortDirectionButton } from '../../_components/SortDirectionButton';
import styles from './ReviewHistory.module.css';

/**
 * Keep the controls mounted and responsive while the server renders the new
 * review list. Native selects are updated optimistically rather than jumping
 * back to the last URL value until router.push completes.
 */
export function ReviewHistoryControls(filters: ReviewHistoryFilters) {
    const router = useRouter();
    const [selected, updateSelected] = useOptimistic(
        filters,
        (current: ReviewHistoryFilters, change: Partial<ReviewHistoryFilters>): ReviewHistoryFilters => ({
            ...current,
            ...change,
        }),
    );
    const [, startTransition] = useTransition();

    function change(next: Partial<ReviewHistoryFilters>) {
        const updated = { ...selected, ...next };
        if (
            updated.status === selected.status &&
            updated.sortBy === selected.sortBy &&
            updated.order === selected.order
        ) return;

        // Changing a filter or direction starts from page one, preserving the
        // other current (including optimistically selected) controls.
        const href = reviewHistoryHref({ ...updated, trail: [] });
        startTransition(() => {
            updateSelected(next);
            router.push(href);
        });
    }

    return <ReviewHistoryControlsView selected={selected} onChange={change} />;
}

/** Pure view keeps native option labels untouched and supports focused rendering tests. */
export function ReviewHistoryControlsView({
    selected,
    onChange,
}: {
    selected: ReviewHistoryFilters;
    onChange: (next: Partial<ReviewHistoryFilters>) => void;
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
