import type { PerformanceScores } from '@iron-bro/contracts/api';
import styles from './PerformanceMetrics.module.css';

export type PerformanceMetricEntry = { label: string; value: string };

/** Reusable compact metric card, independent of the data source and page. */
export function PerformanceMetric({ label, value }: PerformanceMetricEntry) {
    return (
        <div className={styles.metric}>
            <span>{label}</span>
            <strong>{value}</strong>
        </div>
    );
}

export function PerformanceMetricGrid({ entries }: { entries: readonly PerformanceMetricEntry[] }) {
    return (
        <div className={styles.grid}>
            {entries.map(({ label, value }) => (
                <PerformanceMetric key={label} label={label} value={value} />
            ))}
        </div>
    );
}

/** Format only; scores are computed and persisted by the backend. */
export function PerformanceScoreMetrics({ scores }: { scores: PerformanceScores }) {
    const number = (value: number, digits: number) =>
        value.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
    return (
        <PerformanceMetricGrid
            entries={[
                { label: 'Weight', value: scores.weight.toLocaleString('en-US', { maximumFractionDigits: 2 }) },
                { label: 'Rating', value: number(scores.rating, 3) },
                { label: 'Performance Score', value: number(scores.performanceScore, 3) },
            ]}
        />
    );
}
