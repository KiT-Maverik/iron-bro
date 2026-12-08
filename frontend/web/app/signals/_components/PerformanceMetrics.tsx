import { useId } from 'react';
import type { PerformanceScores } from '@iron-bro/contracts/api';

import { performanceMetricQuestions } from '../../../content/performanceMetricQuestions';
import { formatGroupedNumber } from '../../../utils/numbers/formatGroupedNumber';
import styles from './PerformanceMetrics.module.css';

type PerformanceQuestionId = (typeof performanceMetricQuestions)[number]['id'];

export type PerformanceMetricEntry = {
    label: string;
    value: string;
    questionId?: PerformanceQuestionId;
};

/** Reusable metric card; Q&A explanations are attached only when requested. */
export function PerformanceMetric({ label, value, questionId }: PerformanceMetricEntry) {
    const tooltipId = useId();
    const help = questionId ? performanceMetricQuestions.find((question) => question.id === questionId) : undefined;

    return (
        <div className={styles.metric}>
            <div className={styles.header}>
                <span className={styles.label}>{label}</span>
                {help && (
                    <div className={styles.info}>
                        <button
                            className={styles.infoButton}
                            type="button"
                            aria-label={`About ${label}`}
                            aria-describedby={tooltipId}
                        >
                            <span aria-hidden="true">ⓘ</span>
                        </button>
                        <div className={styles.tooltip} role="tooltip" id={tooltipId}>
                            <strong className={styles.tooltipTitle}>{help.question}</strong>
                            <p>{help.answer}</p>
                        </div>
                    </div>
                )}
            </div>
            <strong className={styles.value}>{value}</strong>
        </div>
    );
}

export function PerformanceMetricGrid({ entries }: { entries: readonly PerformanceMetricEntry[] }) {
    return (
        <div className={styles.grid}>
            {entries.map(({ label, value, questionId }) => (
                <PerformanceMetric key={label} label={label} value={value} questionId={questionId} />
            ))}
        </div>
    );
}

/** Uniform performance summary; values are computed by the backend, not here. */
export function PerformanceSummaryMetrics({
    deliveredLabel,
    deliveredValue,
    scores,
}: {
    deliveredLabel: string;
    deliveredValue: string;
    scores: PerformanceScores;
}) {
    return (
        <PerformanceMetricGrid
            entries={[
                { label: deliveredLabel, value: deliveredValue },
                {
                    label: 'Weight',
                    value: formatGroupedNumber(scores.weight, Number.isInteger(scores.weight) ? 0 : 2),
                    questionId: 'metric-weight',
                },
                { label: 'Rating', value: formatGroupedNumber(scores.rating, 3), questionId: 'metric-rating' },
                {
                    label: 'Consensus',
                    value: scores.consensusScore === null ? 'N/A' : `${formatGroupedNumber(scores.consensusScore, 1)}%`,
                    questionId: 'metric-consensus',
                },
                {
                    label: 'Performance Score',
                    value: formatGroupedNumber(scores.performanceScore, 3),
                    questionId: 'metric-performance-score',
                },
            ]}
        />
    );
}
