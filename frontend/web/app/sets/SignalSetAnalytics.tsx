'use client';

import { useGetSignalSetAnalytics } from '@iron-bro/api-hooks/endpoints/visitor';
import styles from './setDetails.module.css';

const fmt = (value: number | null) => (value === null ? 'Not public' : value.toLocaleString('en-US'));

export function SignalSetAnalytics({ setId }: { setId: string }) {
    const { analytics, getSignalSetAnalytics: query } = useGetSignalSetAnalytics(setId);
    if (query.isPending) return <p role="status">Loading aggregate usage statistics…</p>;
    if (query.isError || !analytics) return <p role="status">Aggregate statistics are currently unavailable.</p>;
    return (
        <section aria-label="Set usage and effectiveness">
            <h2>Usage & review outcomes</h2>
            <p className={styles.hint}>
                Self-reported results from MCP reviews initiated with this set. Counts are not unique projects or
                independently verified bugs.
            </p>
            <div className={styles.categories}>
                <div className={styles.category}>
                    <span>Set page requests</span>
                    <strong>{fmt(analytics.setPageRequests)}</strong>
                </div>
                <div className={styles.category}>
                    <span>Signal checks issued</span>
                    <strong>{fmt(analytics.issuedChecks)}</strong>
                </div>
                <div className={styles.category}>
                    <span>Checks completed</span>
                    <strong>{fmt(analytics.checked)}</strong>
                </div>
                <div className={styles.category}>
                    <span>Suspected findings</span>
                    <strong>{fmt(analytics.suspected)}</strong>
                </div>
                <div className={styles.category}>
                    <span>Confirmed findings</span>
                    <strong>{fmt(analytics.confirmed)}</strong>
                </div>
                <div className={styles.category}>
                    <span>False positives</span>
                    <strong>{fmt(analytics.falsePositive)}</strong>
                </div>
                <div className={styles.category}>
                    <span>Share of explicit verdicts confirmed</span>
                    <strong>
                        {analytics.confirmationRate === null
                            ? 'Not public'
                            : `${Math.round(analytics.confirmationRate * 100)}%`}
                    </strong>
                </div>
            </div>
            <p className={styles.hint}>
                Withheld, skipped, and undecided results are not negative findings. Confirmation share excludes those
                cases and is rounded and suppressed for small samples. Set page requests include public browsing and
                paginated requests, not unique reviews.
            </p>
        </section>
    );
}
