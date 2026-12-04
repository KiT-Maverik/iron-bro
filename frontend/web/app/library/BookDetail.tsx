'use client';

import Link from 'next/link';
import { useGetBook, useGetSignalSet } from '@iron-bro/api-hooks/endpoints/visitor';
import { categoryLabel } from '../signals/_utils/categoryLabel';
import { SignalSetAnalytics } from '../sets/SignalSetAnalytics';
import styles from './library.module.css';

function BookCategories({ setId }: { setId: string }) {
    const { set, getSignalSet: query } = useGetSignalSet(setId);
    if (query.isPending) return <p role="status">Loading covered categories…</p>;
    if (query.isError || !set) return null;
    return (
        <section>
            <h2>Signals and categories</h2>
            <p className={styles.prose}>
                {set.signalCount} published signals across {set.categories.length} categories.
            </p>
            <ul>
                {set.categories.map((item) => (
                    <li key={item.category}>
                        {categoryLabel(item.category)} · {item.count}
                    </li>
                ))}
            </ul>
        </section>
    );
}

function ExploreSignalSetLink({ setId }: { setId: string }) {
    const { set } = useGetSignalSet(setId);
    return <Link href={`/sets/${encodeURIComponent(set?.slug ?? setId)}`}>Explore the signal set ↗</Link>;
}

export function BookDetail({ slug }: { slug: string }) {
    const { book, getBook: query } = useGetBook(slug);
    if (query.isPending) return <p role="status">Loading book…</p>;
    if (query.isError)
        return (
            <div role="alert" className={styles.status}>
                <p>
                    {'status' in query.error && query.error.status === 404 ? 'Book not found.' : 'Could not load book.'}
                </p>
                <Link href="/library">Back to Library</Link>
            </div>
        );
    if (!book) return <p role="status">Book not found.</p>;
    return (
        <article>
            <Link href="/library" className={styles.action}>
                ← All books
            </Link>
            <div className={styles.detail}>
                <div className={styles.detailCover}>
                    {book.coverUrl ? (
                        <img src={book.coverUrl} alt={`Cover of ${book.title}`} />
                    ) : (
                        <span>IRON BRO LIBRARY</span>
                    )}
                </div>
                <div>
                    <p className={styles.eyebrow}>ENGINEERING LIBRARY / {book.publicationYear ?? 'UNDATED'}</p>
                    <h1>{book.title}</h1>
                    {book.subtitle && <p className={styles.subtitle}>{book.subtitle}</p>}
                    <p className={styles.authors}>By {book.authors.join(', ')}</p>
                    <p className={styles.prose}>{book.description}</p>
                    {book.authorDescription && (
                        <section>
                            <h2>About the author</h2>
                            <p className={styles.prose}>{book.authorDescription}</p>
                        </section>
                    )}
                    {book.isbn && <p className={styles.meta}>ISBN: {book.isbn}</p>}
                    <BookCategories setId={book.signalSetId} />
                    <SignalSetAnalytics setId={book.signalSetId} />
                    <div className={styles.links}>
                        <ExploreSignalSetLink setId={book.signalSetId} />
                        {book.url && (
                            <a href={book.url} target="_blank" rel="noopener noreferrer">
                                Publisher / book website ↗
                            </a>
                        )}
                    </div>
                </div>
            </div>
        </article>
    );
}
