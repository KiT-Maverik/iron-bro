'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useListBooks, useListSignalSets } from '@iron-bro/api-hooks/endpoints/visitor';
import styles from './library.module.css';

export function BookLibrary() {
    const { books, listBooks: query } = useListBooks();
    const { sets } = useListSignalSets();
    const slugsBySetId = new Map(sets.map((set) => [set.id, set.slug]));
    const [search, setSearch] = useState('');
    const [sort, setSort] = useState<'title' | 'newest'>('title');
    const visible = useMemo(
        () =>
            books
                .filter((book) =>
                    `${book.title} ${book.authors.join(' ')}`.toLowerCase().includes(search.trim().toLowerCase()),
                )
                .sort((a, b) =>
                    sort === 'title'
                        ? a.title.localeCompare(b.title) || a.id.localeCompare(b.id)
                        : (b.publicationYear ?? 0) - (a.publicationYear ?? 0) || a.title.localeCompare(b.title),
                ),
        [books, search, sort],
    );

    if (query.isPending) return <p role="status">Loading books…</p>;
    if (query.isError)
        return (
            <div role="alert" className={styles.status}>
                <p>Could not load books: {query.error.message}</p>
                <button onClick={() => void query.refetch()}>Retry</button>
            </div>
        );
    if (!books.length)
        return (
            <p className={styles.status} role="status">
                No books have been published in the library yet.
            </p>
        );

    return (
        <section aria-label="Published books">
            <div className={styles.filters}>
                <label>
                    Search books
                    <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Title or author" />
                </label>
                <label>
                    Sort by
                    <select value={sort} onChange={(e) => setSort(e.target.value as 'title' | 'newest')}>
                        <option value="title">Title</option>
                        <option value="newest">Publication year</option>
                    </select>
                </label>
            </div>
            {visible.length === 0 ? (
                <p role="status">No matching books.</p>
            ) : (
                <div className={styles.grid}>
                    {visible.map((book) => (
                        <article className={styles.card} key={book.id}>
                            <Link
                                href={`/library/${encodeURIComponent(book.slug)}`}
                                className={styles.cover}
                                aria-label={`Read about ${book.title}`}
                            >
                                {book.coverUrl ? (
                                    <img src={book.coverUrl} alt={`Cover of ${book.title}`} loading="lazy" />
                                ) : (
                                    <span aria-hidden="true">BOOK / IRON BRO</span>
                                )}
                            </Link>
                            <div className={styles.cardBody}>
                                <p className={styles.meta}>{book.publicationYear ?? 'Publication year unknown'}</p>
                                <h2>
                                    <Link href={`/library/${encodeURIComponent(book.slug)}`}>{book.title}</Link>
                                </h2>
                                <p>{book.authors.join(', ')}</p>
                                <Link
                                    className={styles.action}
                                    href={`/sets/${encodeURIComponent(slugsBySetId.get(book.signalSetId) ?? book.signalSetId)}`}
                                >
                                    Explore signal set ↗
                                </Link>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}
