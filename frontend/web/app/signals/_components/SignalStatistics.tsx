import type { PerformanceScores, SignalStatistics as Statistics } from '@iron-bro/contracts/api';

import { signalsPageContent as copy } from '../../../content/signals.content';
import { PerformanceDistribution, PerformanceHero } from './PerformanceWidgets';
import { PerformanceScoreMetrics } from './PerformanceMetrics';
import { formatCompactNumber } from '../../../utils/numbers/formatCompactNumber';
import styles from '../signals.module.css';

type Group = 'checkStatus' | 'finding' | 'userVerdict' | 'fixStatus';

const groups: ReadonlyArray<{ key: Group; title: string }> = [
    { key: 'checkStatus', ...copy.detail.statistics.groups.checkStatus },
    { key: 'finding', ...copy.detail.statistics.groups.finding },
    { key: 'userVerdict', ...copy.detail.statistics.groups.userVerdict },
    { key: 'fixStatus', ...copy.detail.statistics.groups.fixStatus },
];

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
    const content = copy.detail.statistics;

    return (
        <section className={styles.statistics} aria-label={ariaLabel}>
            {statistics === null ? (
                <div className={styles.statisticsEmpty} role="status">
                    <strong>{content.unavailable}</strong>
                </div>
            ) : (
                <>
                    <PerformanceHero
                        label={deliveredLabel}
                        value={
                            statistics.delivery.served === undefined
                                ? content.suppressed
                                : formatCompactNumber(statistics.delivery.served)
                        }
                    />
                    {scores && (
                        <div className={styles.statisticsScoreMetrics}>
                            <PerformanceScoreMetrics scores={scores} />
                        </div>
                    )}
                    <div className={styles.statisticsGrid}>
                        {groups.map(({ key, title }) => {
                            // Suppressed buckets are unknown, never zeros.
                            const entries = Object.entries(statistics[key]).flatMap(([value, count]) =>
                                typeof count === 'number' ? [[value, count] as const] : [],
                            );
                            return <PerformanceDistribution key={key} title={title} entries={entries} />;
                        })}
                    </div>
                </>
            )}
        </section>
    );
}
