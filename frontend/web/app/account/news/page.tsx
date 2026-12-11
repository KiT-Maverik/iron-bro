import Link from 'next/link';
import type { Metadata } from 'next';
import { NewsList_Schema } from '@iron-bro/contracts/api';
import { EmptyState } from '../../_components/EmptyState';
import { ownerData } from '../_lib/server';
import { NewsSeen } from './NewsSeen';
import styles from '../account.module.css';

export const metadata: Metadata = { title: 'News — Iron Bro' };

export default async function AccountNewsPage({ searchParams }: { searchParams: Promise<{ cursor?: string }> }) {
    const params = await searchParams;
    const validCursor =
        typeof params.cursor === 'string' &&
        /^[1-9]\d*$/.test(params.cursor) &&
        Number.isSafeInteger(Number(params.cursor))
            ? params.cursor
            : undefined;
    const result = await ownerData('news' + (validCursor ? '?cursor=' + validCursor : ''), NewsList_Schema);
    return (
        <>
            {!validCursor && <NewsSeen latestNewsId={result.news[0]?.id ?? 0} />}
            {result.news.length ? (
                <ul className={`${styles.list} ${styles.newsList}`}>
                    {result.news.map((item) => (
                        <li className={styles.listItem} key={item.id}>
                            <div className={styles.newsItemHeading}>
                                <time className={styles.newsDateBadge} dateTime={item.createdAt}>
                                    {new Date(item.createdAt).toLocaleDateString('en-GB', {
                                        day: 'numeric',
                                        month: 'long',
                                        year: 'numeric',
                                    })}
                                </time>
                                <h2 className={styles.newsItemTitle}>{item.title}</h2>
                            </div>
                            <p>{item.description}</p>
                        </li>
                    ))}
                </ul>
            ) : (
                <EmptyState
                    message={validCursor ? 'No more news' : 'No news yet'}
                    description={
                        validCursor
                            ? 'You are all caught up.'
                            : 'New signals, signal sets, benchmarks, tools, and platform updates will appear here. News is available to both you and your Iron Bro through MCP, so you can always stay up to date together.'
                    }
                />
            )}
            {(validCursor || result.nextCursor) && (
                <nav className={styles.newsPagination} aria-label="News pages">
                    {validCursor && (
                        <Link className={styles.link} href="/account/news">
                            Newest
                        </Link>
                    )}
                    {result.nextCursor && (
                        <Link className={styles.link} href={'/account/news?cursor=' + result.nextCursor}>
                            Older news
                        </Link>
                    )}
                </nav>
            )}
        </>
    );
}
