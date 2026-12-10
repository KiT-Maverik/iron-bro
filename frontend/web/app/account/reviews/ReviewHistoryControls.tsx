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
            <label className={styles.onlyOpen}>
                <input
                    className={styles.switch}
                    type="checkbox"
                    role="switch"
                    checked={filters.onlyOpen}
                    disabled={pending}
                    onChange={(event) => change({ onlyOpen: event.currentTarget.checked })}
                />
                <span>Only open</span>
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
                    <span aria-hidden="true">{filters.order === 'asc' ? '↑' : '↓'}</span>
                    {filters.order.toUpperCase()}
                </button>
            </div>
        </div>
    );
}
