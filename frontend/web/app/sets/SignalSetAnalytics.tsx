import type { GetSignalSet_Output } from '@iron-bro/contracts/api';
import styles from './setDetails.module.css';

type Statistics = GetSignalSet_Output['statistics'];

const fmt = (value: number | null) => (value === null ? 'Not public' : value.toLocaleString('en-US'));

export function SignalSetAnalytics({ statistics }: { statistics: Statistics }) {
    if (statistics === null) {
        return (
            <p className={styles.performanceEmpty} role="status">
                Statistics unavailable
            </p>
        );
    }
    const entries = [
        { label: 'Set page requests', value: fmt(statistics.setPageRequests) },
        { label: 'Signal checks issued', value: fmt(statistics.issuedChecks) },
        { label: 'Checks completed', value: fmt(statistics.checked) },
        { label: 'Suspected findings', value: fmt(statistics.suspected) },
        { label: 'Confirmed findings', value: fmt(statistics.confirmed) },
        { label: 'False positives', value: fmt(statistics.falsePositive) },
        {
            label: 'Share of explicit verdicts confirmed',
            value:
                statistics.confirmationRate === null
                    ? 'Not public'
                    : `${Math.round(statistics.confirmationRate * 100)}%`,
        },
    ];
    return (
        <section aria-label="Set usage and effectiveness">
            <div className={styles.summaryMetrics}>
                {entries.map(({ label, value }) => (
                    <div className={styles.summaryMetric} key={label}>
                        <span>{label}</span>
                        <strong>{value}</strong>
                    </div>
                ))}
            </div>
        </section>
    );
}
