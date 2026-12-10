import type { GetSignalSet_Output } from '@iron-bro/contracts/api';

import { areaLabel, categoryLabel } from '../signals/_utils/categoryLabel';
import { PerformanceMetricGrid } from '../signals/_components/PerformanceMetrics';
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
                                <strong>{count.toLocaleString('en-US')}</strong>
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
            <PerformanceMetricGrid
                entries={[
                    { label: 'Published signals', value: total.toLocaleString('en-US') },
                    { label: 'Categories', value: set.categories.length.toLocaleString('en-US') },
                    { label: 'Review areas', value: set.areas.length.toLocaleString('en-US') },
                ]}
            />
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
