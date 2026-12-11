'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { NewsList_Schema } from '@iron-bro/contracts/api';
import type { NewsItem, NewsList } from '@iron-bro/contracts/api';
import { Button } from '../../_components/Button';
import { EmptyState } from '../../_components/EmptyState';
import { Tab, TabPanel } from '../../_components/TabPanel';
import { newsStatusQueryKey } from '../_lib/newsStatusQueryKey';
import styles from '../account.module.css';

type View = 'new' | 'archive';

const categoryStyles: Record<NewsItem['category'], string> = {
    info: styles.newsCategoryInfo,
    mcp: styles.newsCategoryMcp,
    agents: styles.newsCategoryAgents,
    signals: styles.newsCategorySignals,
    benchmarks: styles.newsCategoryBenchmarks,
    updates: styles.newsCategoryUpdates,
};
const categoryLabels: Record<NewsItem['category'], string> = {
    info: 'Info',
    mcp: 'MCP',
    agents: 'Agents',
    signals: 'Signals',
    benchmarks: 'Benchmarks',
    updates: 'Updates',
};

function NewsCards({ items }: { items: NewsItem[] }) {
    return (
        <ul className={`${styles.list} ${styles.newsList}`}>
            {items.map((item) => (
                <li className={styles.listItem} key={item.id}>
                    <div className={styles.newsItemHeading}>
                        <span className={`${styles.newsCategory} ${categoryStyles[item.category]}`}>
                            {categoryLabels[item.category]}
                        </span>
                        <h2 className={styles.newsItemTitle}>{item.title}</h2>
                        <time className={styles.newsItemDate} dateTime={item.createdAt}>
                            {new Date(item.createdAt).toLocaleDateString('en-GB', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric',
                            })}
                        </time>
                    </div>
                    <p>{item.description}</p>
                </li>
            ))}
        </ul>
    );
}

/** Preserve issued items in memory while the current News page remains mounted. */
export function NewsFeed({ initial }: { initial: NewsList }) {
    const queryClient = useQueryClient();
    const [view, setView] = useState<View>('new');
    const [newItems, setNewItems] = useState(initial.news);
    const [newCursor, setNewCursor] = useState(initial.nextCursor);
    const [archiveItems, setArchiveItems] = useState<NewsItem[] | null>(null);
    const [archiveCursor, setArchiveCursor] = useState<number | null>(null);
    const [loading, setLoading] = useState(false);
    const [loadError, setLoadError] = useState(false);
    const [ackError, setAckError] = useState(false);
    const requestInFlight = useRef(false);

    const acknowledge = useCallback(
        async (lastSeenNewsId: number) => {
            try {
                const response = await fetch('/api/account/news/seen', {
                    method: 'POST',
                    headers: { 'content-type': 'application/x-www-form-urlencoded' },
                    body: new URLSearchParams({ lastSeenNewsId: String(lastSeenNewsId) }).toString(),
                    cache: 'no-store',
                });
                if (!response.ok) throw new Error('Could not save news read status');
                setAckError(false);
                await queryClient.invalidateQueries({ queryKey: newsStatusQueryKey });
            } catch {
                // Keep the displayed cards. If acknowledgement failed, they may appear again after reload.
                setAckError(true);
            }
        },
        [queryClient],
    );

    // Only acknowledge batches AFTER React committed them to the screen.
    // New is ordered oldest-first, so the final visible ID is a safe monotonic watermark.
    const lastIssuedId = newItems.at(-1)?.id ?? 0;
    useEffect(() => {
        if (lastIssuedId > 0) void acknowledge(lastIssuedId);
    }, [acknowledge, lastIssuedId]);

    const loadBatch = async (target: View) => {
        if (requestInFlight.current) return;
        const cursor = target === 'new' ? newCursor : archiveCursor;
        const initialArchive = target === 'archive' && archiveItems === null;
        if (!initialArchive && cursor === null) return;

        requestInFlight.current = true;
        setLoading(true);
        setLoadError(false);
        try {
            const query = new URLSearchParams({ view: target });
            if (cursor !== null) query.set('cursor', String(cursor));
            const response = await fetch('/api/account/news?' + query.toString(), { cache: 'no-store' });
            if (!response.ok) throw new Error('Could not load news');
            const batch = NewsList_Schema.parse(await response.json());
            if (target === 'new') {
                setNewItems((previous) => {
                    const issuedIds = new Set(previous.map((item) => item.id));
                    return [...previous, ...batch.news.filter((item) => !issuedIds.has(item.id))];
                });
                setNewCursor(batch.nextCursor);
            } else {
                setArchiveItems((previous) => {
                    const alreadyLoaded = previous ?? [];
                    const issuedIds = new Set(alreadyLoaded.map((item) => item.id));
                    return [...alreadyLoaded, ...batch.news.filter((item) => !issuedIds.has(item.id))];
                });
                setArchiveCursor(batch.nextCursor);
            }
        } catch {
            setLoadError(true);
        } finally {
            requestInFlight.current = false;
            setLoading(false);
        }
    };

    const changeView = (next: View) => {
        setView(next);
        setLoadError(false);
        if (next === 'archive' && archiveItems === null) void loadBatch('archive');
    };
    const items = view === 'new' ? newItems : (archiveItems ?? []);
    const nextCursor = view === 'new' ? newCursor : archiveCursor;
    const archiveNotLoaded = view === 'archive' && archiveItems === null;

    return (
        <>
            <TabPanel<View>
                value={view}
                onChange={changeView}
                ariaLabel="News categories"
                id="account-news-tabs"
                panelId="account-news-tab-content"
                className={styles.newsTabs}
            >
                <Tab value="new">New</Tab>
                <Tab value="archive">Archive</Tab>
            </TabPanel>
            <section
                id="account-news-tab-content"
                role="tabpanel"
                aria-labelledby={`account-news-tabs-tab-${view === 'new' ? 0 : 1}`}
                tabIndex={0}
                aria-busy={loading}
            >
                {items.length ? (
                    <NewsCards items={items} />
                ) : archiveNotLoaded && loading ? (
                    <p className={styles.muted} role="status">Loading news…</p>
                ) : archiveNotLoaded && loadError ? null : (
                    <EmptyState
                        message={view === 'new' ? "You're all caught up" : 'No news yet'}
                        description={
                            view === 'new'
                                ? 'New Iron Bro updates will appear here. You can find every published update in Archive.'
                                : 'Updates about MCP, agents, signals and benchmarks will appear here.'
                        }
                    />
                )}
                {view === 'new' && ackError && (
                    <div className={styles.newsError} role="alert">
                        <span>Could not save your read status. These updates may reappear after reloading.</span>
                        <Button size="sm" variant="secondary" onClick={() => acknowledge(lastIssuedId)}>Retry</Button>
                    </div>
                )}
                {loadError && (
                    <div className={styles.newsError} role="alert">
                        <span>Could not load more news.</span>
                        <Button size="sm" variant="secondary" disabled={loading} onClick={() => loadBatch(view)}>
                            Retry
                        </Button>
                    </div>
                )}
                {nextCursor !== null && items.length > 0 && (
                    <div className={styles.newsLoadMore}>
                        <Button variant="secondary" loading={loading} onClick={() => loadBatch(view)}>
                            See next
                        </Button>
                    </div>
                )}
            </section>
        </>
    );
}
