import type { PublicCardPerformance } from '@iron-bro/contracts/api';
import Link from 'next/link';
import { cardMetricQuestionHref } from '../../../content/performanceMetricQuestions';
import { formatCompactNumber } from '../../../utils/numbers/formatCompactNumber';
import { formatGroupedNumber } from '../../../utils/numbers/formatGroupedNumber';
import styles from './CardMetrics.module.css';
import { MetricIcon, type MetricKind } from './MetricIcon';

type Metric = { kind: MetricKind; label: string; value: string; fullValue: string };

function scoreText(value: number, digits: number): string {
    return Math.abs(value) >= 10000 ? formatCompactNumber(value) : formatGroupedNumber(value, digits);
}

// Temporary local UI preview. Never publish synthetic statistics in production.
const developmentPreview: PublicCardPerformance = {
    served: 45500,
    scores: { weight: 128, rating: 0.875, performanceScore: 45.567, consensusScore: 76.4 },
};

/** Compact, accessible public metrics; never fall back to hidden raw scores. */
export function CardMetrics({
    performance,
    signalCount,
    signalCountHref,
    developmentPreviewEnabled = true,
}: {
    performance: PublicCardPerformance | null;
    signalCount?: number;
    signalCountHref?: string;
    /** No demo metrics for owner-private collections. */
    developmentPreviewEnabled?: boolean;
}) {
    const entries: Metric[] = [];
    if (signalCount !== undefined) {
        entries.push({
            kind: 'signals',
            label: 'Signals',
            value: formatCompactNumber(signalCount),
            fullValue: formatGroupedNumber(signalCount, 0),
        });
    }
    const displayedPerformance =
        performance ?? (developmentPreviewEnabled && process.env.NODE_ENV === 'development' ? developmentPreview : null);
    if (displayedPerformance) {
        const { served, scores } = displayedPerformance;
        entries.push(
            {
                kind: 'served',
                label: 'Served',
                value: formatCompactNumber(served),
                fullValue: formatGroupedNumber(served, 0),
            },
            {
                kind: 'weight',
                label: 'Weight',
                value: scoreText(scores.weight, Number.isInteger(scores.weight) ? 0 : 2),
                fullValue: formatGroupedNumber(scores.weight, 2),
            },
            {
                kind: 'rating',
                label: 'Rating',
                value: scoreText(scores.rating, 3),
                fullValue: formatGroupedNumber(scores.rating, 3),
            },
            {
                kind: 'consensus',
                label: 'Consensus',
                value: scores.consensusScore === null ? 'N/A' : `${scoreText(scores.consensusScore, 1)}%`,
                fullValue:
                    scores.consensusScore === null
                        ? 'No comparable verdicts'
                        : `${formatGroupedNumber(scores.consensusScore, 1)}%`,
            },
            {
                kind: 'score',
                label: 'Performance Score',
                value: scoreText(scores.performanceScore, 3),
                fullValue: formatGroupedNumber(scores.performanceScore, 3),
            },
        );
    }
    if (entries.length === 0) return null;
    return (
        <div className={styles.metrics} role="group" aria-label="Performance metrics">
            {entries.map(({ kind, label, value, fullValue }) => {
                const isSignalCount = kind === 'signals';
                const href = isSignalCount ? (signalCountHref ?? '/sets') : cardMetricQuestionHref(kind);
                const hint = isSignalCount ? 'Signals in this set' : 'What is it?';
                return (
                    <Link
                        className={styles.metric}
                        href={href}
                        key={kind}
                        aria-label={
                            isSignalCount
                                ? `Signals in this set: ${fullValue}`
                                : `${label}: ${fullValue}. Learn what it means`
                        }
                    >
                        <MetricIcon kind={kind} />
                        <span aria-hidden="true">{value}</span>
                        <span className={styles.metricHint} aria-hidden="true">{hint}</span>
                    </Link>
                );
            })}
        </div>
    );
}
