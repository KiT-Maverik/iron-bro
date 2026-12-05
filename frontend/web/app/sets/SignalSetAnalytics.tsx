import type { GetSignalSet_Output } from '@iron-bro/contracts/api';
import { SignalStatistics } from '../signals/_components/SignalStatistics';
import styles from './setDetails.module.css';

type Statistics = GetSignalSet_Output['statistics'];
const fmt = (value: number | null) => (value === null ? 'Not public' : value.toLocaleString('en-US'));

/**
 * Member-signal performance covers every delivery of a member signal.
 * Set usage below is scoped to MCP deliveries explicitly requesting this set.
 */
export function SignalSetAnalytics({ statistics }: { statistics: Statistics }) {
    if (statistics === null) {
        return <SignalStatistics statistics={null} ariaLabel="Signal set performance" />;
    }

    const entries = [
        { label: 'Set MCP deliveries', value: fmt(statistics.setDeliveries) },
        { label: 'Set page requests', value: fmt(statistics.setPageRequests) },
        { label: 'Signal checks issued through this set', value: fmt(statistics.issuedChecks) },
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
        <div className={styles.performanceStack}>
            <section aria-label="Aggregate performance of member signals">
                <h2 className={styles.performanceHeading}>Member signal performance</h2>
                <p className={styles.hint}>
                    Aggregated across all deliveries of the signals in this set, including reviews started outside this
                    set.
                </p>
                <SignalStatistics
                    statistics={statistics.memberPerformance}
                    deliveredLabel="Member signal deliveries"
                    ariaLabel="Aggregate member signal performance"
                />
            </section>
            <section aria-label="Set-specific usage">
                <h2 className={styles.performanceHeading}>Set usage</h2>
                <p className={styles.hint}>
                    Review outcomes below count only checks issued by MCP requests explicitly selecting this set.
                </p>
                <div className={styles.summaryMetrics}>
                    {entries.map(({ label, value }) => (
                        <div className={styles.summaryMetric} key={label}>
                            <span>{label}</span>
                            <strong>{value}</strong>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
