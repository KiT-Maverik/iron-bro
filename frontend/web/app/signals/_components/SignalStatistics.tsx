import type { PerformanceScores, SignalStatistics as Statistics } from '@iron-bro/contracts/api';

import { signalsPageContent as copy } from '../../../content/signals.content';
import { PerformanceDistribution } from './PerformanceWidgets';
import { PerformanceSummaryMetrics } from './PerformanceMetrics';
import { formatCompactNumber } from '../../../utils/numbers/formatCompactNumber';
import styles from '../signals.module.css';

type Group = 'checkStatus' | 'finding' | 'userVerdict' | 'fixStatus';

const groups: ReadonlyArray<{ key: Group; title: string }> = [
    { key: 'checkStatus', ...copy.detail.statistics.groups.checkStatus },
    { key: 'finding', ...copy.detail.statistics.groups.finding },
    { key: 'userVerdict', ...copy.detail.statistics.groups.userVerdict },
    { key: 'fixStatus', ...copy.detail.statistics.groups.fixStatus },
];

/** Identical summary cards for an individual signal and aggregated set members. */
export function SignalPerformanceOverview({
    statistics,
    scores,
    deliveredLabel = copy.detail.statistics.delivered,
}: {
    statistics: Statistics;
    scores: PerformanceScores;
    deliveredLabel?: string;
}) {
    return (
        <PerformanceSummaryMetrics
            deliveredLabel={deliveredLabel}
            deliveredValue={
                statistics.delivery.served === undefined
                    ? copy.detail.statistics.suppressed
                    : formatCompactNumber(statistics.delivery.served)
            }
            scores={scores}
        />
    );
}

/** Reusable categorical result distributions, separate from headline scores. */
export function SignalPerformanceDistributions({ statistics }: { statistics: Statistics }) {
    return (
        <div className={styles.statisticsGrid}>
            {groups.map(({ key, title }) => {
                // Suppressed buckets are unknown, never zeros.
                const entries = Object.entries(statistics[key]).flatMap(([value, count]) =>
                    typeof count === 'number' ? [[value, count] as const] : [],
                );
                return <PerformanceDistribution key={key} title={title} entries={entries} />;
            })}
        </div>
    );
}

export function SignalStatistics({
    statistics,
    deliveredLabel = copy.detail.statistics.delivered,
    ariaLabel = 'Signal performance',
    scores,
}: {
    statistics: Statistics | null;
    deliveredLabel?: string;
    ariaLabel?: string;
    scores?: PerformanceScores;
}) {
    return (
        <section className={styles.statistics} aria-label={ariaLabel}>
            {statistics === null || scores === undefined ? (
                <div className={styles.statisticsEmpty} role="status">
                    <strong>{copy.detail.statistics.unavailable}</strong>
                </div>
            ) : (
                <div className={styles.statisticsStack}>
                    <SignalPerformanceOverview
                        statistics={statistics}
                        scores={scores}
                        deliveredLabel={deliveredLabel}
                    />
                    <SignalPerformanceDistributions statistics={statistics} />
                </div>
            )}
        </section>
    );
}
