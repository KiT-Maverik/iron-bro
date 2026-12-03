'use client';

import Link from 'next/link';
import { useGetSignalSet, useListBooks } from '@iron-bro/api-hooks/endpoints/visitor';
import { categoryLabel } from '../signals/_utils/categoryLabel';
import { SignalSetAnalytics } from './SignalSetAnalytics';
import styles from './setDetails.module.css';

export function SignalSetDetail({ setId }: { setId: string }) {
    const { set, getSignalSet: query } = useGetSignalSet(setId);
    const { books } = useListBooks();
    if (query.isPending) return <p role="status">Loading signal set…</p>;
    if (query.isError)
        return (
            <section role="alert">
                <p>
                    {'status' in query.error && query.error.status === 404
                        ? 'Signal set not found.'
                        : 'Could not load the signal set.'}
                </p>
                <Link href="/sets">Back to signal sets</Link>
            </section>
        );
    if (!set) return <p role="status">Signal set not found.</p>;
    const book = books.find((item) => item.signalSetId === set.id);
    return (
        <article className={styles.page}>
            <Link href="/sets" className={styles.back}>
                ← All signal sets
            </Link>
            <header className={styles.header}>
                <p className={styles.eyebrow}>CURATED ENGINEERING / SIGNAL SET</p>
                <h1>{set.name}</h1>
                <p>{set.description ?? 'A curated collection of engineering signals for contextual code review.'}</p>
                <div className={styles.links}>
                    <Link href={`/signals?setId=${encodeURIComponent(set.id)}`}>Browse these signals ↗</Link>
                    {book && (
                        <Link href={`/library/${encodeURIComponent(book.slug)}`}>Source book: {book.title} ↗</Link>
                    )}
                </div>
            </header>
            <section aria-label="Categories covered">
                <h2>Coverage by category</h2>
                <p className={styles.hint}>A signal may belong to several categories. Counts may overlap.</p>
                <p className={styles.total}>{set.signalCount} published signals</p>
                {set.categories.length ? (
                    <div className={styles.categories}>
                        {set.categories.map((item) => (
                            <div key={item.category} className={styles.category}>
                                <span>{categoryLabel(item.category)}</span>
                                <strong>{item.count}</strong>
                                <div className={styles.track} aria-hidden="true">
                                    <span style={{ width: `${(100 * item.count) / Math.max(1, set.signalCount)}%` }} />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p>No published signals in this set yet.</p>
                )}
            </section>
            <SignalSetAnalytics setId={set.id} />
            <section aria-label="Included signals">
                <h2>Signals in this set</h2>
                <div className={styles.signals}>
                    {set.signals.map((signal) => (
                        <div key={signal.id} className={styles.signal}>
                            <p className={styles.eyebrow}>
                                {signal.id} · {signal.categories.map(categoryLabel).join(' / ')}
                            </p>
                            <h3>
                                <Link
                                    href={`/signals/${encodeURIComponent(signal.id)}?setId=${encodeURIComponent(set.id)}`}
                                >
                                    {signal.name}
                                </Link>
                            </h3>
                            <p>{signal.summary}</p>
                        </div>
                    ))}
                </div>
            </section>
        </article>
    );
}
