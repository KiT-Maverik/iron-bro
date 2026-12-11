import type { PublicCardPerformance } from '@iron-bro/contracts/api';
import { performanceMetricQuestions } from '../../../content/performanceMetricQuestions';
import { formatCompactNumber } from '../../../utils/numbers/formatCompactNumber';
import { formatGroupedNumber } from '../../../utils/numbers/formatGroupedNumber';
import styles from './CardMetrics.module.css';

type MetricKind = 'signals' | 'served' | 'weight' | 'rating' | 'score' | 'consensus';
type Metric = { kind: MetricKind; label: string; value: string; fullValue: string };

function MetricIcon({ kind }: { kind: MetricKind }) {
    const common = {
        width: 15,
        height: 15,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round' as const,
        strokeLinejoin: 'round' as const,
        'aria-hidden': true as const,
    };
    switch (kind) {
        case 'signals':
            return (
                <svg {...common}>
                    <rect x="5" y="3" width="14" height="18" rx="2" />
                    <path d="M9 8h6M9 12h6M9 16h3" />
                </svg>
            );
        case 'served':
            return (
                <svg {...common}>
                    <path d="m22 2-7 20-4-9-9-4Z" />
                    <path d="M22 2 11 13" />
                </svg>
            );
        case 'weight':
            return (
                <svg {...common}>
                    <path d="M12 3v18M5 7h14M4 7l-3 6h6L4 7ZM20 7l-3 6h6l-3-6ZM8 21h8" />
                </svg>
            );
        case 'rating':
            return (
                <svg {...common}>
                    <path d="m12 2 3.1 6.3 7 .9-5.1 5 .9 7-5.9-3.2-5.9 3.2.9-7-5.1-5 7-.9Z" />
                </svg>
            );
        case 'consensus':
            return (
                <svg {...common}>
                    <path d="M3 12 8 17 13 12M11 12l4 4 6-7" />
                    <circle cx="12" cy="12" r="10" />
                </svg>
            );
        case 'score':
            return (
                <svg {...common}>
                    <path d="M8 21h8M12 17v4M7 3h10v8a5 5 0 0 1-10 0V3ZM7 6H3v3a4 4 0 0 0 4 4M17 6h4v3a4 4 0 0 1-4 4" />
                </svg>
            );
    }
}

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
    developmentPreviewEnabled = true,
}: {
    performance: PublicCardPerformance | null;
    signalCount?: number;
    /** Never show illustrative statistics for owner-private resources. */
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
        performance ??
        (developmentPreviewEnabled && process.env.NODE_ENV === 'development' ? developmentPreview : null);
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
    const consensusHelp = performanceMetricQuestions.find((question) => question.id === 'metric-consensus')!;
    return (
        <div className={styles.metrics}>
            {entries.map(({ kind, label, value, fullValue }) => (
                <span
                    className={styles.metric}
                    key={kind}
                    title={kind === 'consensus' ? undefined : label + ': ' + fullValue}
                >
                    <span className={styles.screenReaderOnly}>
                        {label}: {fullValue}
                        {kind === 'consensus' ? '. ' + consensusHelp.answer : ''}
                    </span>
                    <MetricIcon kind={kind} />
                    <span aria-hidden="true">{value}</span>
                    {kind === 'consensus' && (
                        <span className={styles.consensusHelp} aria-hidden="true">
                            ⓘ<span className={styles.consensusTooltip}>{consensusHelp.answer}</span>
                        </span>
                    )}
                </span>
            ))}
        </div>
    );
}
