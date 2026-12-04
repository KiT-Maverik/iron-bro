import Link from 'next/link';
import type { GetSignalSet_Output } from '@iron-bro/contracts/api';

import { areaLabel, categoryLabel } from '../signals/_utils/categoryLabel';
import styles from './setDetails.module.css';

type Signal = GetSignalSet_Output['signals'][number];
type Count = { value: string; count: number };

function countValues(values: readonly string[]): Count[] {
    const counts = new Map<string, number>();
    for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
    return [...counts]
        .map(([value, count]) => ({ value, count }))
        .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));
}

function labelValue(value: string): string {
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
export function SignalSetStats({
    set,
    sourceBook,
}: {
    set: GetSignalSet_Output;
    sourceBook?: { slug: string; title: string };
}) {
    const signals: readonly Signal[] = set.signals;
    const total = set.signalCount;
    return (
        <div className={styles.stats}>
            <div className={styles.sectionHeading}>
                <h2>Set composition</h2>
                <p className={styles.hint}>
                    Coverage across published signals in this set. Category is exclusive; other facets can overlap
                    because a signal may target multiple areas, languages or technologies.
                </p>
            </div>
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
                    entries={countValues(signals.flatMap((signal) => signal.areas.map(areaLabel)))}
                    total={total}
                    label={(value) => value}
                />
                <Distribution
                    title="Languages"
                    entries={countValues(signals.flatMap((signal) => signal.languages))}
                    total={total}
                />
                <Distribution
                    title="Frameworks"
                    entries={countValues(signals.flatMap((signal) => signal.frameworks))}
                    total={total}
                />
                <Distribution
                    title="Architecture styles"
                    entries={countValues(signals.flatMap((signal) => signal.architectureStyles))}
                    total={total}
                />
            </div>
            {sourceBook && (
                <section className={styles.sourceBook}>
                    <h3>Source book</h3>
                    <Link href={`/library/${encodeURIComponent(sourceBook.slug)}`}>{sourceBook.title}</Link>
                </section>
            )}
        </div>
    );
}
