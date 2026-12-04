import type { GetSignalSet_Output } from '@iron-bro/contracts/api';

import { areaLabel, categoryLabel } from '../signals/_utils/categoryLabel';
import { facetCounts, type Count } from './signalSetStats.utils';
import styles from './setDetails.module.css';

type Signal = GetSignalSet_Output['signals'][number];

function labelValue(value: string): string {
    if (value === 'Not specified') return value;
    const names: Record<string, string> = {
        typescript: 'TypeScript',
        javascript: 'JavaScript',
        nextjs: 'Next.js',
        nodejs: 'Node.js',
        react: 'React',
        vue: 'Vue',
        angular: 'Angular',
    };
    return names[value] ?? value.replace(/-/g, ' ').replace(/\b\w/g, (character) => character.toUpperCase());
}

function Distribution({
    title,
    entries,
    total,
    label = labelValue,
}: {
    title: string;
    entries: Count[];
    total: number;
    label?: (value: string) => string;
}) {
    return (
        <section className={styles.distribution} aria-label={title}>
            <h3>{title}</h3>
            {entries.length === 0 ? (
                <p className={styles.hint}>No specified values in this set.</p>
            ) : (
                <div className={styles.distributionRows}>
                    {entries.map(({ value, count }) => (
                        <div className={styles.distributionRow} key={value}>
                            <div className={styles.distributionLabel}>
                                <span>{label(value)}</span>
                                <strong title={`${count} of ${total} signals`}>
                                    {count.toLocaleString('en-US')}{' '}
                                    <span className={styles.distributionDenominator}>
                                        / {total.toLocaleString('en-US')}
                                    </span>
                                </strong>
                            </div>
                            <div className={styles.track} aria-hidden="true">
                                <span style={{ width: `${(100 * count) / Math.max(1, total)}%` }} />
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
}

/** Composition counts come from actual published set members, not static set metadata. */
export function SignalSetStats({ set }: { set: GetSignalSet_Output }) {
    const signals: readonly Signal[] = set.signals;
    const total = set.signalCount;
    return (
        <div className={styles.stats}>
            <div className={styles.summaryMetrics}>
                <div className={styles.summaryMetric}>
                    <span>Published signals</span>
                    <strong>{total.toLocaleString('en-US')}</strong>
                </div>
                <div className={styles.summaryMetric}>
                    <span>Categories</span>
                    <strong>{set.categories.length.toLocaleString('en-US')}</strong>
                </div>
                <div className={styles.summaryMetric}>
                    <span>Review areas</span>
                    <strong>{set.areas.length.toLocaleString('en-US')}</strong>
                </div>
            </div>
            <div className={styles.statsGrid}>
                <Distribution
                    title="Categories"
                    entries={set.categories.map(({ category, count }) => ({ value: categoryLabel(category), count }))}
                    total={total}
                    label={(value) => value}
                />
                <Distribution
                    title="Review areas"
                    entries={facetCounts(signals.map((signal) => signal.areas.map(areaLabel)))}
                    total={total}
                    label={(value) => value}
                />
                <Distribution
                    title="Languages"
                    entries={facetCounts(signals.map((signal) => signal.languages))}
                    total={total}
                />
                <Distribution
                    title="Frameworks"
                    entries={facetCounts(signals.map((signal) => signal.frameworks))}
                    total={total}
                />
                <Distribution
                    title="Architecture styles"
                    entries={facetCounts(signals.map((signal) => signal.architectureStyles))}
                    total={total}
                />
            </div>
        </div>
    );
}
