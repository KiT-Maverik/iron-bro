'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import type { ReviewHistoryFilters } from './reviewHistoryQuery';
import { reviewHistoryHref } from './reviewHistoryQuery';
import styles from './ReviewHistory.module.css';

export function ReviewHistoryControls(filters: ReviewHistoryFilters) {
    const router = useRouter();
    const [pending, startTransition] = useTransition();

    function change(next: Partial<ReviewHistoryFilters>) {
        // A filter/order change always starts from page one of the new result set.
        const href = reviewHistoryHref({ ...filters, ...next, trail: [] });
        startTransition(() => router.push(href));
    }

    return (
        <div className={styles.controls} aria-label="Review history controls">
            <label className={styles.statusControls} htmlFor="review-history-status">
                <span>Show</span>
                <select
                    id="review-history-status"
                    className={styles.select}
                    value={filters.status}
                    disabled={pending}
                    onChange={(event) => change({ status: event.currentTarget.value as ReviewHistoryFilters['status'] })}
                >
                    <option value="all">All</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="open">Open</option>
                </select>
            </label>
            <div className={styles.sortControls}>
                <label htmlFor="review-history-sort">Sort by</label>
                <select
                    id="review-history-sort"
                    className={styles.select}
                    value={filters.sortBy}
                    disabled={pending}
                    onChange={(event) => change({ sortBy: event.currentTarget.value as ReviewHistoryFilters['sortBy'] })}
                >
                    <option value="created">Created</option>
                    <option value="name">Name</option>
                </select>
                <button
                    type="button"
                    className={styles.direction}
                    disabled={pending}
                    onClick={() => change({ order: filters.order === 'asc' ? 'desc' : 'asc' })}
                    aria-label={filters.order === 'asc' ? 'Sort descending' : 'Sort ascending'}
                    title={filters.order === 'asc' ? 'Change to descending' : 'Change to ascending'}
                >
                    <span className={styles.directionLabel} aria-hidden="true">
                        <span className={filters.order === 'asc' ? styles.directionActive : styles.directionHidden}>ASC</span>
                        <span className={filters.order === 'desc' ? styles.directionActive : styles.directionHidden}>DESC</span>
                    </span>
                </button>
            </div>
        </div>
    );
}
