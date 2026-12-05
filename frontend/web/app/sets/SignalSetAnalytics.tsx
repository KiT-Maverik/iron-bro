import type { GetSignalSet_Output } from '@iron-bro/contracts/api';
import {
    SignalPerformanceDistributions,
    SignalPerformanceOverview,
    SignalStatistics,
} from '../signals/_components/SignalStatistics';
import { PerformanceMetricGrid } from '../signals/_components/PerformanceMetrics';
import { formatCompactNumber } from '../../utils/numbers/formatCompactNumber';
import styles from './setDetails.module.css';

type Statistics = GetSignalSet_Output['statistics'];
const fmt = (value: number | null) => (value === null ? 'Not public' : formatCompactNumber(value));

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
            <section aria-label="Aggregate member signal metrics">
                <h2 className={styles.performanceHeading}>Aggregate metrics</h2>
                <p className={styles.hint}>
                    Deliveries cover the signals in this set, including reviews outside the set. Weight, Rating and
                    Performance Score are averages across all current members, including unreviewed signals.
                </p>
                <SignalPerformanceOverview
                    statistics={statistics.memberPerformance}
                    scores={statistics.scores}
                    deliveredLabel="Member signal deliveries"
                />
            </section>
            <section aria-label="Member signal review outcomes">
                <h2 className={styles.performanceHeading}>Review outcome breakdown</h2>
                <p className={styles.hint}>
                    Outcome distributions cover all deliveries of member signals, including reviews started outside
                    this set.
                </p>
                <SignalPerformanceDistributions statistics={statistics.memberPerformance} />
            </section>
            <section aria-label="Set-specific usage">
                <h2 className={styles.performanceHeading}>Set usage</h2>
                <p className={styles.hint}>
                    Review outcomes below count only checks issued by MCP requests explicitly selecting this set.
                </p>
                <PerformanceMetricGrid entries={entries} />
            </section>
        </div>
    );
}
