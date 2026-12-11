'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { NewsList_Schema } from '@iron-bro/contracts/api';
import type { NewsItem, NewsList } from '@iron-bro/contracts/api';
import { newsCategories } from '@iron-bro/db/safe';
import type { NewsCategory } from '@iron-bro/db/safe';
import { Button } from '../../_components/Button';
import { EmptyState } from '../../_components/EmptyState';
import { PageControls } from '../../_components/PageControls';
import { Tab, TabPanel } from '../../_components/TabPanel';
import { newsStatusQueryKey } from '../_lib/newsStatusQueryKey';
import styles from '../account.module.css';

type View = 'new' | 'archive';
type SortOrder = 'asc' | 'desc';
type FeedSelection = { view: View; category: NewsCategory | ''; search: string; sort: SortOrder };
type FeedBatch = { items: NewsItem[]; nextCursor: number | null; loading: boolean; error: boolean };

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

/** Stable, identity-based cache key binds every batch cursor to its exact filters and order. */
function selectionKey(selection: FeedSelection): string {
    return JSON.stringify([selection.view, selection.category, selection.search, selection.sort]);
}

/** Keep only letters, combining accents and spaces; backend validates the same bound independently. */
function sanitizeSearch(raw: string): string {
    return Array.from(raw.replace(/[^\p{L}\p{M} ]/gu, '')).slice(0, 80).join('');
}

const initialSelection: FeedSelection = { view: 'new', category: '', search: '', sort: 'asc' };

/**
 * News batches are retained per tab/filter/sort combination until this route unmounts.
 * The legacy human watermark may only be advanced on an unfiltered, ascending New feed:
 * otherwise skipped category/search results would be lost.
 */
export function NewsFeed({ initial }: { initial: NewsList }) {
    const queryClient = useQueryClient();
    const [view, setView] = useState<View>('new');
    const [category, setCategory] = useState<NewsCategory | ''>('');
    const [searchDraft, setSearchDraft] = useState('');
    const [search, setSearch] = useState('');
    const [orderByView, setOrderByView] = useState<Record<View, SortOrder>>({
        new: 'asc',
        archive: 'desc',
    });
    const sort = orderByView[view];
    const selection: FeedSelection = { view, category, search, sort };
    const key = selectionKey(selection);
    const [feeds, setFeeds] = useState<Record<string, FeedBatch>>({
        [selectionKey(initialSelection)]: {
            items: initial.news,
            nextCursor: initial.nextCursor,
            loading: false,
            error: false,
        },
    });
    const inFlight = useRef(new Set<string>());
    const acknowledgedId = useRef(0);
    const latestAcknowledgement = useRef(0);
    const [ackError, setAckError] = useState(false);
    const current = feeds[key];

    const loadBatch = useCallback(
        async (selectionToLoad: FeedSelection, cursor: number | null, append: boolean) => {
            const targetKey = selectionKey(selectionToLoad);
            if (inFlight.current.has(targetKey)) return;
            inFlight.current.add(targetKey);
            setFeeds((previous) => ({
                ...previous,
                [targetKey]: {
                    items: append ? (previous[targetKey]?.items ?? []) : [],
                    nextCursor: append ? (previous[targetKey]?.nextCursor ?? null) : null,
                    loading: true,
                    error: false,
                },
            }));
            try {
                const query = new URLSearchParams({
                    view: selectionToLoad.view,
                    sort: selectionToLoad.sort,
                });
                if (selectionToLoad.category) query.set('category', selectionToLoad.category);
                if (selectionToLoad.search) query.set('q', selectionToLoad.search);
                if (cursor !== null) query.set('cursor', String(cursor));
                const response = await fetch('/api/account/news?' + query.toString(), { cache: 'no-store' });
                if (!response.ok) throw new Error('News request failed');
                const batch = NewsList_Schema.parse(await response.json());
                setFeeds((previous) => {
                    const existing = append ? (previous[targetKey]?.items ?? []) : [];
                    const known = new Set(existing.map((item) => item.id));
                    return {
                        ...previous,
                        [targetKey]: {
                            items: [...existing, ...batch.news.filter((item) => !known.has(item.id))],
                            nextCursor: batch.nextCursor,
                            loading: false,
                            error: false,
                        },
                    };
                });
            } catch {
                setFeeds((previous) => ({
                    ...previous,
                    [targetKey]: {
                        items: previous[targetKey]?.items ?? [],
                        nextCursor: previous[targetKey]?.nextCursor ?? null,
                        loading: false,
                        error: true,
                    },
                }));
            } finally {
                inFlight.current.delete(targetKey);
            }
        },
        [],
    );

    // Lazy-load each selection once; returning to the same tab preserves previously issued cards.
    useEffect(() => {
        if (!current && !inFlight.current.has(key)) void loadBatch(selection, null, false);
    }, [key, current, view, category, search, sort, loadBatch]);

    const acknowledge = useCallback(async (lastSeenNewsId: number) => {
        if (!lastSeenNewsId || lastSeenNewsId <= acknowledgedId.current) return;
        latestAcknowledgement.current = Math.max(latestAcknowledgement.current, lastSeenNewsId);
        try {
            const response = await fetch('/api/account/news/seen', {
                method: 'POST',
                headers: { 'content-type': 'application/x-www-form-urlencoded' },
                body: new URLSearchParams({ lastSeenNewsId: String(lastSeenNewsId) }).toString(),
                cache: 'no-store',
            });
            if (!response.ok) throw new Error('Read acknowledgement failed');
            acknowledgedId.current = Math.max(acknowledgedId.current, lastSeenNewsId);
            if (lastSeenNewsId >= latestAcknowledgement.current) setAckError(false);
            await queryClient.invalidateQueries({ queryKey: newsStatusQueryKey });
        } catch {
            if (lastSeenNewsId >= latestAcknowledgement.current) setAckError(true);
        }
    }, [queryClient]);

    const eligibleForAutomaticRead = view === 'new' && !category && !search && sort === 'asc';
    const lastVisibleId = eligibleForAutomaticRead ? (current?.items.at(-1)?.id ?? 0) : 0;
    useEffect(() => {
        if (lastVisibleId > acknowledgedId.current) void acknowledge(lastVisibleId);
    }, [lastVisibleId, acknowledge]);

    function applySearch(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const normalized = searchDraft.trim().replace(/ +/g, ' ');
        setSearch(normalized);
    }

    const hasFilters = Boolean(category || search);
    const filtersPreventRead = view === 'new' && (hasFilters || sort === 'desc');
    const waitingForFirstBatch = !current || (current.loading && current.items.length === 0);

    return (
        <>
            <PageControls
                left={
                    <>
                        <form className={styles.newsSearchForm} onSubmit={applySearch} role="search">
                            <input
                                className={styles.newsSearchInput}
                                type="search"
                                aria-label="Search news by title or description"
                                placeholder="Search news"
                                value={searchDraft}
                                maxLength={80}
                                onChange={(event) => setSearchDraft(sanitizeSearch(event.target.value))}
                            />
                            <Button type="submit" size="sm" variant="secondary">
                                Search
                            </Button>
                        </form>
                        <label className={styles.newsCategoryFilter}>
                            <span>Category</span>
                            <select
                                value={category}
                                onChange={(event) => setCategory(event.target.value as NewsCategory | '')}
                            >
                                <option value="">All categories</option>
                                {newsCategories.map((value) => (
                                    <option key={value} value={value}>{categoryLabels[value]}</option>
                                ))}
                            </select>
                        </label>
                        {hasFilters && (
                            <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => { setCategory(''); setSearchDraft(''); setSearch(''); }}
                            >
                                Clear
                            </Button>
                        )}
                    </>
                }
                right={
                    <div className={styles.newsSortGroup}>
                        <span>Publish date</span>
                        <button
                            type="button"
                            className={styles.newsSortButton}
                            aria-label={`Sort by publish date: ${sort === 'asc' ? 'oldest first' : 'newest first'}. Click to reverse.`}
                            onClick={() => setOrderByView((previous) => ({
                                ...previous,
                                [view]: previous[view] === 'asc' ? 'desc' : 'asc',
                            }))}
                        >
                            <span className={styles.newsSortLabel} aria-hidden="true">
                                <span className={sort === 'asc' ? '' : styles.newsSortLabelHidden}>Oldest first</span>
                                <span className={sort === 'desc' ? '' : styles.newsSortLabelHidden}>Newest first</span>
                            </span>
                        </button>
                    </div>
                }
            />
            <TabPanel<View>
                value={view}
                onChange={setView}
                ariaLabel="News sections"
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
                aria-busy={current?.loading ?? false}
            >
                {current?.items.length ? (
                    <NewsCards items={current.items} />
                ) : waitingForFirstBatch ? (
                    <p className={styles.muted} role="status">Loading news…</p>
                ) : current?.error ? null : (
                    <EmptyState
                        message={view === 'new' ? "You're all caught up" : 'No news yet'}
                        description={
                            view === 'new'
                                ? 'No unread news matches these filters. Every published update is available in Archive.'
                                : 'No published news matches these filters.'
                        }
                    />
                )}
                {filtersPreventRead && (current?.items.length ?? 0) > 0 && (
                    <p className={styles.newsReadNotice}>
                        Filtered or newest-first New results remain unread until you view them in unfiltered, oldest-first order.
                    </p>
                )}
                {view === 'new' && ackError && (
                    <div className={styles.newsError} role="alert">
                        <span>Could not save your read status. These updates may reappear after reloading.</span>
                        <Button size="sm" variant="secondary" onClick={() => acknowledge(lastVisibleId)}>
                            Retry
                        </Button>
                    </div>
                )}
                {current?.error && (
                    <div className={styles.newsError} role="alert">
                        <span>Could not load news.</span>
                        <Button
                            size="sm"
                            variant="secondary"
                            disabled={current.loading}
                            onClick={() => loadBatch(selection, current.nextCursor, current.items.length > 0)}
                        >
                            Retry
                        </Button>
                    </div>
                )}
                {current?.nextCursor !== null && current?.nextCursor !== undefined && (
                    <div className={styles.newsLoadMore}>
                        <Button
                            variant="secondary"
                            loading={current.loading}
                            onClick={() => loadBatch(selection, current.nextCursor, true)}
                        >
                            See next
                        </Button>
                    </div>
                )}
            </section>
        </>
    );
}
