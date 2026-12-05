import { signalsPageContent as copy } from '../../../content/signals.content';
import { formatCompactNumber } from '../../../utils/numbers/formatCompactNumber';
import { formatGroupedNumber } from '../../../utils/numbers/formatGroupedNumber';
import styles from '../signals.module.css';

/** The same presentational widgets render individual and aggregated signal counts. */
export function PerformanceHero({ label, value }: { label: string; value: string }) {
    return (
        <div className={styles.statisticsHero}>
            <span>{label}</span>
            <strong>{value}</strong>
        </div>
    );
}

const countLabel = formatCompactNumber;
const valueLabel = (value: string) =>
    copy.detail.statistics.valueLabels[value as keyof typeof copy.detail.statistics.valueLabels] ??
    value.replaceAll('-', ' ');

export function PerformanceDistribution({
    title,
    entries,
}: {
    title: string;
    entries: ReadonlyArray<readonly [string, number]>;
}) {
    const largest = Math.max(...entries.map(([, count]) => count), 1);
    return (
        <section className={styles.statisticsCard}>
            <h3>{title}</h3>
            {entries.length === 0 ? (
                <p className={styles.statisticsNoData}>{copy.detail.statistics.noPublicBuckets}</p>
            ) : (
                <div className={styles.statisticsRows}>
                    {[...entries]
                        .sort((a, b) => b[1] - a[1])
                        .map(([value, count]) => (
                            <div className={styles.statisticsRow} key={value}>
                                <div className={styles.statisticsRowLabel}>
                                    <span>{valueLabel(value)}</span>
                                    <strong title={formatGroupedNumber(count)}>{countLabel(count)}</strong>
                                </div>
                                <div className={styles.statisticsTrack} aria-hidden="true">
                                    <span style={{ width: `${(count / largest) * 100}%` }} />
                                </div>
                            </div>
                        ))}
                </div>
            )}
        </section>
    );
}
