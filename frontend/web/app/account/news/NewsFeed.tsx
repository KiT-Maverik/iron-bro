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
import { ErrorState } from '../../_components/ErrorState';
import { LoadingState } from '../../_components/LoadingState';
import { PageControls } from '../../_components/PageControls';
import { Tab, TabPanel } from '../../_components/TabPanel';
import { Toast } from '../../_components/Toast';
import { newsStatusQueryKey } from '../_lib/newsStatusQueryKey';
import styles from '../account.module.css';

type View = 'new' | 'archive';
type SortOrder = 'asc' | 'desc';
type Criteria = { category: NewsCategory | ''; search: string; sort: SortOrder };
type Selection = Criteria & { view: View; page?: number };
type FeedBatch = { items: NewsItem[]; nextCursor: number | null; totalCount: number | null; page: number | null; loading: boolean; error: boolean };

const categoryStyles: Record<NewsCategory, string> = {
    info: styles.newsCategoryInfo,
    mcp: styles.newsCategoryMcp,
    agents: styles.newsCategoryAgents,
    signals: styles.newsCategorySignals,
    benchmarks: styles.newsCategoryBenchmarks,
    updates: styles.newsCategoryUpdates,
};
const categoryLabels: Record<NewsCategory, string> = {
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

const defaults: Record<View, Criteria> = {
    new: { category: '', search: '', sort: 'asc' },
    archive: { category: '', search: '', sort: 'desc' },
};

function selectionKey(selection: Selection): string {
    return JSON.stringify([selection.view, selection.category, selection.search, selection.sort, selection.view === 'archive' ? (selection.page ?? 1) : null]);
}

function sanitizeSearch(raw: string): string {
    return Array.from(raw.replace(/[^\p{L}\p{M} ]/gu, '')).slice(0, 80).join('');
}

function normalizeSearch(text: string): string {
    return text.trim().replace(/ +/g, ' ');
}

async function fetchNews(selection: Selection, cursor: number | null): Promise<NewsList> {
    const query = new URLSearchParams({ view: selection.view, sort: selection.sort });
    if (selection.category) query.set('category', selection.category);
    if (selection.search) query.set('q', selection.search);
    if (selection.view === 'new' && cursor !== null) query.set('cursor', String(cursor));
    if (selection.view === 'archive') query.set('page', String(selection.page ?? 1));
    const response = await fetch('/api/account/news?' + query.toString(), { cache: 'no-store' });
    if (!response.ok) throw new Error('Could not load news');
    return NewsList_Schema.parse(await response.json());
}

/** Archive uses known total count, not the New feed's continuation cursor. */
function NewsPagination({
    page,
    totalCount,
    pending,
    onPageChange,
}: {
    page: number;
    totalCount: number;
    pending: boolean;
    onPageChange: (page: number) => void;
}) {
    const totalPages = Math.ceil(totalCount / 10);
    if (totalPages <= 1) return null;
    const start = Math.max(1, Math.min(page - 2, totalPages - 4));
    const end = Math.min(totalPages, start + 4);
    return (
        <nav className={styles.newsPageNav} aria-label="Archive pagination" aria-busy={pending}>
            <button type="button" disabled={pending || page === 1} onClick={() => onPageChange(page - 1)}>
                Previous
            </button>
            {start > 1 && <span aria-hidden="true">…</span>}
            {Array.from({ length: end - start + 1 }, (_, index) => start + index).map((number) => (
                <button
                    type="button"
                    key={number}
                    aria-current={number === page ? 'page' : undefined}
                    aria-label={`Page ${number}`}
                    disabled={pending || number === page}
                    onClick={() => onPageChange(number)}
                >
                    {number}
                </button>
            ))}
            {end < totalPages && <span aria-hidden="true">…</span>}
            <button type="button" disabled={pending || page >= totalPages} onClick={() => onPageChange(page + 1)}>
                Next
            </button>
            <span className={styles.newsPageCount}>{totalCount} news</span>
        </nav>
    );
}

/**
 * Draft controls never send requests. Search atomically applies them after a successful fetch,
 * keeping the previous cards visible (including an empty state) during the transition.
 * New uses a cached keyset cursor; Archive caches independently numbered pages.
 */
export function NewsFeed({ initial }: { initial: NewsList }) {
    const queryClient = useQueryClient();
    const [view, setView] = useState<View>('new');
    const [draftByView, setDraftByView] = useState<Record<View, Criteria>>(() => ({
        new: { ...defaults.new },
        archive: { ...defaults.archive },
    }));
    const [appliedByView, setAppliedByView] = useState<Record<View, Criteria>>(() => ({
        new: { ...defaults.new },
        archive: { ...defaults.archive },
    }));
    const [feeds, setFeeds] = useState<Record<string, FeedBatch>>({
        [selectionKey({ view: 'new', ...defaults.new })]: {
            items: initial.news,
            nextCursor: initial.nextCursor,
            totalCount: initial.totalCount,
            page: initial.page,
            loading: false,
            error: false,
        },
    });
    const [archivePage, setArchivePage] = useState(1);
    const [pagePending, setPagePending] = useState(false);
    const [applying, setApplying] = useState(false);
    const [notification, setNotification] = useState<{ id: number; message: string } | null>(null);
    const nextNotificationId = useRef(0);
    const showErrorToast = (message: string) => {
        nextNotificationId.current += 1;
        setNotification({ id: nextNotificationId.current, message });
    };
    const [ackError, setAckError] = useState(false);
    const inFlight = useRef(new Set<string>());
    const acknowledgedId = useRef(0);
    const latestAcknowledgement = useRef(0);

    const draft = draftByView[view];
    const applied = appliedByView[view];
    const selection: Selection = { view, ...applied, ...(view === 'archive' ? { page: archivePage } : {}) };
    const key = selectionKey(selection);
    const current = feeds[key];
    const canApply =
        draft.category !== applied.category ||
        normalizeSearch(draft.search) !== applied.search ||
        draft.sort !== applied.sort;
    const canClearDraft =
        draft.category !== defaults[view].category ||
        draft.search !== defaults[view].search ||
        draft.sort !== defaults[view].sort;

    const updateDraft = (change: Partial<Criteria>) => {
        setDraftByView((previous) => ({
            ...previous,
            [view]: { ...previous[view], ...change },
        }));
    };

    const loadBatch = useCallback(async (target: Selection, cursor: number | null, append: boolean) => {
        const targetKey = selectionKey(target);
        if (inFlight.current.has(targetKey)) return;
        inFlight.current.add(targetKey);
        setFeeds((previous) => ({
            ...previous,
            [targetKey]: {
                items: previous[targetKey]?.items ?? [],
                nextCursor: previous[targetKey]?.nextCursor ?? null,
                totalCount: previous[targetKey]?.totalCount ?? null,
                page: previous[targetKey]?.page ?? null,
                loading: true,
                error: false,
            },
        }));
        try {
            const result = await fetchNews(target, cursor);
            setFeeds((previous) => {
                const existing = append ? (previous[targetKey]?.items ?? []) : [];
                const known = new Set(existing.map((item) => item.id));
                return {
                    ...previous,
                    [targetKey]: {
                        items: [...existing, ...result.news.filter((item) => !known.has(item.id))],
                        nextCursor: result.nextCursor,
                        totalCount: result.totalCount,
                        page: result.page,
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
                    totalCount: previous[targetKey]?.totalCount ?? null,
                    page: previous[targetKey]?.page ?? null,
                    loading: false,
                    error: true,
                },
            }));
        } finally {
            inFlight.current.delete(targetKey);
        }
    }, []);

    const acknowledge = useCallback(async (lastSeenNewsId: number) => {
        if (lastSeenNewsId <= acknowledgedId.current || lastSeenNewsId <= 0) return;
        latestAcknowledgement.current = Math.max(latestAcknowledgement.current, lastSeenNewsId);
        try {
            const response = await fetch('/api/account/news/seen', {
                method: 'POST',
                headers: { 'content-type': 'application/x-www-form-urlencoded' },
                body: new URLSearchParams({ lastSeenNewsId: String(lastSeenNewsId) }).toString(),
                cache: 'no-store',
            });
            if (!response.ok) throw new Error('Could not acknowledge news');
            acknowledgedId.current = Math.max(acknowledgedId.current, lastSeenNewsId);
            if (lastSeenNewsId >= latestAcknowledgement.current) setAckError(false);
            await queryClient.invalidateQueries({ queryKey: newsStatusQueryKey });
        } catch {
            if (lastSeenNewsId >= latestAcknowledgement.current) setAckError(true);
        }
    }, [queryClient]);

    // The monotonic watermark is safe ONLY for a contiguous oldest-first, unfiltered New batch.
    const automaticallyRead = view === 'new' && !applied.category && !applied.search && applied.sort === 'asc';
    const lastVisibleId = automaticallyRead ? (current?.items.at(-1)?.id ?? 0) : 0;
    useEffect(() => {
        if (lastVisibleId > acknowledgedId.current) void acknowledge(lastVisibleId);
    }, [lastVisibleId, acknowledge]);

    async function applyFilters(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!canApply || applying) return;

        const next: Criteria = { ...draft, search: normalizeSearch(draft.search) };
        const target: Selection = { view, ...next, ...(view === 'archive' ? { page: 1 } : {}) };
        const targetKey = selectionKey(target);
        setNotification(null);

        // Switching to previously fetched results is instant; no new SQL request.
        if (feeds[targetKey] && !feeds[targetKey].error) {
            if (view === 'archive') setArchivePage(1);
            setAppliedByView((previous) => ({ ...previous, [view]: next }));
            return;
        }

        setApplying(true);
        try {
            const result = await fetchNews(target, null);
            setFeeds((previous) => ({
                ...previous,
                [targetKey]: {
                    items: result.news,
                    nextCursor: result.nextCursor,
                    totalCount: result.totalCount,
                    page: result.page,
                    loading: false,
                    error: false,
                },
            }));
            // The old cards never disappear while the request is pending.
            if (view === 'archive') setArchivePage(1);
            setAppliedByView((previous) => ({ ...previous, [view]: next }));
        } catch {
            showErrorToast('Search failed. Your previous results are still available. Try Search again.');
        } finally {
            setApplying(false);
        }
    }

    async function changeArchivePage(nextPage: number) {
        if (pagePending || applying || view !== 'archive' || nextPage === archivePage || nextPage < 1) return;
        const target: Selection = { view: 'archive', ...appliedByView.archive, page: nextPage };
        const targetKey = selectionKey(target);
        setNotification(null);
        if (feeds[targetKey] && !feeds[targetKey].error) {
            setArchivePage(nextPage);
            return;
        }
        setPagePending(true);
        try {
            const result = await fetchNews(target, null);
            setFeeds((previous) => ({
                ...previous,
                [targetKey]: {
                    items: result.news,
                    nextCursor: null,
                    totalCount: result.totalCount,
                    page: result.page,
                    loading: false,
                    error: false,
                },
            }));
            setArchivePage(nextPage);
        } catch {
            showErrorToast('Could not load that archive page. Your previous results are still available.');
        } finally {
            setPagePending(false);
        }
    }

    function changeView(nextView: View) {
        setView(nextView);
        setNotification(null);
        const target: Selection = {
            view: nextView,
            ...appliedByView[nextView],
            ...(nextView === 'archive' ? { page: archivePage } : {}),
        };
        if (!feeds[selectionKey(target)]) void loadBatch(target, null, false);
    }

    const waitingForFirstBatch = current === undefined || (current.loading && current.items.length === 0);
    const filteredNew = view === 'new' && !automaticallyRead;

    return (
        <>
            <PageControls
                left={
                    <form
                        id="account-news-search-form"
                        className={styles.newsSearchForm}
                        role="search"
                        onSubmit={(event) => { void applyFilters(event); }}
                    >
                        <label className={styles.newsCategoryFilter}>
                            <span className={styles.newsCategoryPrefix}>Category:</span>
                            <select
                                aria-label="News category"
                                value={draft.category}
                                onChange={(event) => updateDraft({ category: event.target.value as NewsCategory | '' })}
                            >
                                <option value="">All</option>
                                {newsCategories.map((category) => (
                                    <option key={category} value={category}>{categoryLabels[category]}</option>
                                ))}
                            </select>
                        </label>
                        <button
                            type="button"
                            className={styles.newsSortButton}
                            aria-label={`Sort by publish date: ${draft.sort === 'asc' ? 'oldest first' : 'newest first'}. Click to reverse.`}
                            onClick={() => updateDraft({ sort: draft.sort === 'asc' ? 'desc' : 'asc' })}
                        >
                            <span className={styles.newsSortLabel} aria-hidden="true">
                                <span className={draft.sort === 'asc' ? '' : styles.newsSortLabelHidden}>Oldest first</span>
                                <span className={draft.sort === 'desc' ? '' : styles.newsSortLabelHidden}>Newest first</span>
                            </span>
                        </button>
                        <input
                            className={styles.newsSearchInput}
                            type="search"
                            aria-label="Search by title"
                            placeholder="Search by title"
                            value={draft.search}
                            maxLength={80}
                            onChange={(event) => updateDraft({ search: sanitizeSearch(event.target.value) })}
                        />
                    </form>
                }
                right={
                    <>
                        <Button
                            type="button"
                            variant="secondary"
                            disabled={!canClearDraft || applying || pagePending}
                            onClick={() => updateDraft({ ...defaults[view] })}
                        >
                            Clear filters
                        </Button>
                        <Button
                            type="submit"
                            form="account-news-search-form"
                            variant="primary"
                            loading={applying}
                            disabled={!canApply || applying || pagePending}
                        >
                            Search
                        </Button>
                    </>
                }
            />
            {notification && (
                <Toast
                    key={notification.id}
                    message={notification.message}
                    variant="error"
                />
            )}
            <TabPanel<View>
                value={view}
                onChange={changeView}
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
                aria-busy={(current?.loading ?? false) || pagePending || applying}
                className={styles.newsResults}
            >
                <div
                    key={`${key}:${waitingForFirstBatch ? 'loading' : current?.error ? 'error' : 'ready'}`}
                    className={styles.newsResultContent}
                >
                {current?.items.length ? (
                    <NewsCards items={current.items} />
                ) : waitingForFirstBatch ? (
                    <LoadingState title={view === 'archive' ? 'Loading archive' : 'Loading news'} />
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
                </div>
                {filteredNew && (current?.items.length ?? 0) > 0 && (
                    <p className={styles.newsReadNotice}>
                        Filtered or newest-first New results remain unread until you view them in unfiltered, oldest-first order.
                    </p>
                )}
                {view === 'new' && ackError && (
                    <div className={styles.newsError} role="alert">
                        <span>Could not save your read status. These updates may reappear after reloading.</span>
                        <Button size="sm" variant="secondary" onClick={() => acknowledge(latestAcknowledgement.current)}>
                            Retry
                        </Button>
                    </div>
                )}
                {current?.error && (
                    <ErrorState
                        title={view === 'archive' ? 'Archive temporarily unavailable' : 'News temporarily unavailable'}
                        messages={['Could not load news. Please try again.']}
                        actionLabel="Retry"
                        onAction={() => loadBatch(
                            selection,
                            view === 'new' && current.items.length > 0 ? current.nextCursor : null,
                            view === 'new' && current.items.length > 0,
                        )}
                    />
                )}
                {view === 'new' && current?.nextCursor !== null && current?.nextCursor !== undefined && (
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
                {view === 'archive' && current?.totalCount !== null && current?.totalCount !== undefined && (
                    <NewsPagination
                        page={archivePage}
                        totalCount={current.totalCount}
                        pending={pagePending || applying}
                        onPageChange={(number) => { void changeArchivePage(number); }}
                    />
                )}
            </section>
        </>
    );
}
