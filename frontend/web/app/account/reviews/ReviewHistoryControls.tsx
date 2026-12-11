'use client';

import { useRouter } from 'next/navigation';
import { useOptimistic, useTransition } from 'react';
import type { ReviewHistoryFilters } from './reviewHistoryQuery';
import { reviewHistoryHref } from './reviewHistoryQuery';
import { ReviewHistoryControlsView } from './ReviewHistoryControlsView';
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

    return <ReviewHistoryControlsView selected={selected} onChange={change} styles={styles} />;
}

