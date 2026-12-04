'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import type { PaginationPageSize } from '@iron-bro/contracts/api';
import { SidebarCard, SidebarCardDivider, SidebarCardHeading } from '../_components/SidebarCard';
import { SIGNAL_SET_KINDS, type SignalSetKind } from './setKinds';
import styles from '../signals/signals.module.css';
import setStyles from './sets.module.css';

type RankingWindow = 'week' | 'month' | 'quarter' | 'all-time';

const rankingPeriods: readonly { id: RankingWindow; label: string }[] = [
    { id: 'week', label: 'This week' },
    { id: 'month', label: 'This month' },
    { id: 'quarter', label: 'This quarter' },
    { id: 'all-time', label: 'All time' },
];

/** Navigation shell only: ranking data and time windows are intentionally not implemented. */
export function SignalSetsDirectory({
    kind,
    pageSize,
    children,
}: {
    kind: SignalSetKind;
    pageSize: PaginationPageSize;
    children: ReactNode;
}) {
    const [previewPeriod, setPreviewPeriod] = useState<RankingWindow>('month');

    function kindUrl(next: SignalSetKind) {
        const params = new URLSearchParams({ page: '1', pageSize: String(pageSize) });
        if (next !== 'all') params.set('kind', next);
        return '/sets?' + params;
    }

    return (
        <div className={styles.catalogLayout}>
            <aside className={styles.sidebar} aria-label="Signal set navigation">
                <SidebarCard>
                    <SidebarCardHeading>Rankings</SidebarCardHeading>
                    <SidebarCardDivider />
                    <div className={setStyles.rankings} role="group" aria-label="Ranking period preview">
                        {rankingPeriods.map((period) => (
                            <button
                                key={period.id}
                                type="button"
                                aria-pressed={previewPeriod === period.id}
                                className={setStyles.rankingLink}
                                onClick={() => setPreviewPeriod(period.id)}
                            >
                                {period.label}
                            </button>
                        ))}
                    </div>
                    <p className={setStyles.rankingNote}>Preview only. Time-based rankings are coming later.</p>
                </SidebarCard>
            </aside>
            <div className={styles.results}>
                <nav className={setStyles.quickFilters} aria-label="Signal set types">
                    {SIGNAL_SET_KINDS.map((option) => (
                        <Link
                            key={option.value}
                            className={setStyles.quickFilter}
                            href={kindUrl(option.value)}
                            aria-current={kind === option.value ? 'page' : undefined}
                        >
                            {option.label}
                        </Link>
                    ))}
                </nav>
                {children}
            </div>
        </div>
    );
}
