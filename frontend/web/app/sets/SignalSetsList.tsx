'use client';

import Link from 'next/link';
import { useListSignalSets } from '@iron-bro/api-hooks/endpoints/visitor';
import styles from '../signals/signals.module.css';

export function SignalSetsList() {
    const { sets, listSignalSets: query } = useListSignalSets();
    if (query.isPending)
        return (
            <p className={styles.state} role="status">
                Loading signal sets…
            </p>
        );
    if (query.isError)
        return (
            <div className={styles.state} role="alert">
                <strong>Could not load signal sets</strong>
                <p>{query.error.message}</p>
                <button type="button" onClick={() => void query.refetch()}>
                    Retry
                </button>
            </div>
        );
    if (!sets.length)
        return (
            <p className={styles.state} role="status">
                No curated sets have been published yet. You can still explore signals by category.
            </p>
        );
    return (
        <section className={styles.signalList} aria-label="Published signal sets">
            {sets.map((set) => (
                <article className={styles.signalCard} key={set.id}>
                    <div className={styles.signalMeta}>
                        <code>{set.slug}</code>
                        <span>CURATED SET</span>
                    </div>
                    <h3>
                        <Link href={`/sets/${encodeURIComponent(set.slug)}`}>{set.name}</Link>
                    </h3>
                    <p>{set.description ?? 'Browse signals from this selection, across categories.'}</p>
                    <div className={styles.cardBottom}>
                        <Link href={`/signals?setId=${encodeURIComponent(set.id)}`}>
                            Browse signals <span aria-hidden="true">↗</span>
                        </Link>
                    </div>
                </article>
            ))}
        </section>
    );
}
