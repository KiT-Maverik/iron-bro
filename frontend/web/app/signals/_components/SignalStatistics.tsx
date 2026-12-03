import type { GetSignal_Output } from '@iron-bro/contracts/api';

import { signalsPageContent as copy } from '../../../content/signals.content';
import styles from '../signals.module.css';

type Statistics = GetSignal_Output['statistics'];
type Group = Exclude<keyof Statistics, 'available' | 'delivery'>;

const groups: ReadonlyArray<{ key: Group; title: string; help: string }> = [
    { key: 'checkStatus', ...copy.detail.statistics.groups.checkStatus },
    { key: 'finding', ...copy.detail.statistics.groups.finding },
    { key: 'userVerdict', ...copy.detail.statistics.groups.userVerdict },
    { key: 'fixStatus', ...copy.detail.statistics.groups.fixStatus },
    { key: 'userNote', ...copy.detail.statistics.groups.userNote },
];

const countLabel = (count: number) => count.toLocaleString('en-US');
const valueLabel = (value: string) =>
    copy.detail.statistics.valueLabels[value as keyof typeof copy.detail.statistics.valueLabels] ??
    value.replaceAll('-', ' ');

export function SignalStatistics({ statistics }: { statistics: Statistics }) {
    const content = copy.detail.statistics;

    return (
        <section className={styles.statistics} aria-labelledby="signal-statistics-title">
            <div className={styles.statisticsHeading}>
                <span className={styles.statisticsEyebrow}>{content.eyebrow}</span>
                <h2 id="signal-statistics-title">{content.title}</h2>
                <p>{content.description}</p>
            </div>
            {!statistics.available ? (
                <div className={styles.statisticsEmpty} role="status">
                    <strong>{content.notEnoughTitle}</strong>
                    <p>{content.notEnoughDescription}</p>
                </div>
            ) : (
                <>
                    <div className={styles.statisticsHero}>
                        <span>{content.delivered}</span>
                        <strong>
                            {statistics.delivery.served === undefined
                                ? content.suppressed
                                : countLabel(statistics.delivery.served)}
                        </strong>
                        <p>{content.deliveredDescription}</p>
                    </div>

                    <div className={styles.statisticsGrid}>
                        {groups.map(({ key, title, help }) => {
                            // Omitted privacy-filtered buckets must never appear as zeros.
                            const entries = Object.entries(statistics[key]).flatMap(([value, count]) =>
                                typeof count === 'number' ? [[value, count] as [string, number]] : [],
                            );
                            const largest = Math.max(...entries.map(([, value]) => value), 1);

                            return (
                                <section className={styles.statisticsCard} key={key}>
                                    <div className={styles.statisticsCardHeading}>
                                        <h3>{title}</h3>
                                        <p>{help}</p>
                                    </div>
                                    {entries.length === 0 ? (
                                        <p className={styles.statisticsNoData}>{content.noPublicBuckets}</p>
                                    ) : (
                                        <div className={styles.statisticsRows}>
                                            {entries
                                                .sort((a, b) => b[1] - a[1])
                                                .map(([value, count]) => (
                                                    <div className={styles.statisticsRow} key={value}>
                                                        <div className={styles.statisticsRowLabel}>
                                                            <span>{valueLabel(value)}</span>
                                                            <strong>{countLabel(count)}</strong>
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
                        })}
                    </div>
                    <p className={styles.statisticsPrivacy}>{content.privacyNote}</p>
                </>
            )}
        </section>
    );
}
