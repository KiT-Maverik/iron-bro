'use client';

import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import type { CreateSignalComment_Input } from '@iron-bro/contracts/mcp';
import type {
    DiscussionComment,
    DiscussionCommentHandlers,
    DiscussionResponse,
    DiscussionRevision,
    DiscussionSort,
    DiscussionVisibility,
} from './discussionTypes';
import { DISCUSSION_PAGE_SIZE } from './discussionTypes';
import { flattenDiscussionThreads } from './discussionThreads';
import { DiscussionSidebar } from './DiscussionSidebar';
import { DiscussionCommentList } from './DiscussionCommentList';
import { SignalPagination } from './SignalPagination';
import { DiscussionComposer } from './DiscussionComposer';
import { DiscussionComposerDialog } from './DiscussionComposerDialog';
import { DiscussionDeleteDialog } from './DiscussionDeleteDialog';
import { requestHumanCommentLogin } from './discussionLogin';
import catalogStyles from '../signals.module.css';
import styles from './SignalDiscussions.module.css';
import { Button } from '../../_components/Button';

export type { DiscussionResponse } from './discussionTypes';
export { flattenDiscussionThreads } from './discussionThreads';

type Visibility = DiscussionVisibility;
type Sort = DiscussionSort;
type Comment = DiscussionComment;
type Revision = DiscussionRevision;
type PostResponse = { code?: string; message?: string };
const LIMIT = DISCUSSION_PAGE_SIZE;
const COMMENT_PAGE_SIZES = [10, 20, 40, 50] as const;
type CommentPageSize = (typeof COMMENT_PAGE_SIZES)[number];

async function readJson<T>(response: Response): Promise<T> {
    const payload: unknown = await response.json().catch(() => ({}));
    if (!response.ok) {
        const error = payload && typeof payload === 'object' ? (payload as PostResponse) : {};
        throw new Error([error.code, error.message].filter(Boolean).join(': ') || 'Discussion request failed.');
    }
    return payload as T;
}

async function post<T>(action: string, payload: unknown): Promise<T> {
    return readJson<T>(
        await fetch('/api/discussions', {
            method: 'POST',
            credentials: 'same-origin',
            cache: 'no-store',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ action, payload }),
        }),
    );
}

export function SignalDiscussions({
    signalId,
    initialDiscussion = null,
}: {
    signalId: string;
    initialDiscussion?: DiscussionResponse | null;
}) {
    const [comments, setComments] = useState<Comment[]>(initialDiscussion?.comments ?? []);
    const [revisions, setRevisions] = useState<Revision[]>(initialDiscussion?.revisions ?? []);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState<CommentPageSize>(LIMIT);
    const [totalCount, setTotalCount] = useState(initialDiscussion?.totalCount ?? 0);
    const [authenticated, setAuthenticated] = useState(initialDiscussion?.viewerAuthenticated ?? false);
    const [canComment, setCanComment] = useState(initialDiscussion?.viewerCanComment ?? false);
    // First-page comments arrive with SSR. Revalidate only when the user changes
    // a filter or requests a refresh; avoid a redundant Strict Mode effect fetch.
    const fetchInBrowser = useRef(initialDiscussion === null);
    const [sort, setSort] = useState<Sort>('newest');
    const [revisionId, setRevisionId] = useState('');
    const [refresh, setRefresh] = useState(0);
    const [loading, setLoading] = useState(initialDiscussion === null);
    const [error, setError] = useState('');
    const [actionError, setActionError] = useState('');
    const [busy, setBusy] = useState(false);
    const [composerOpen, setComposerOpen] = useState(false);
    const [content, setContent] = useState('');
    const [visibility, setVisibility] = useState<Visibility>('private');
    const [replyTo, setReplyTo] = useState<Comment | null>(null);
    const [intentKey, setIntentKey] = useState('');
    const [pendingDelete, setPendingDelete] = useState<Comment | null>(null);
    const [deleteError, setDeleteError] = useState('');

    useEffect(() => {
        if (!fetchInBrowser.current) return;
        const controller = new AbortController();
        const query = new URLSearchParams({ signalId, sort, limit: String(pageSize), page: String(page) });
        if (revisionId) query.set('revisionId', revisionId);
        void fetch('/api/discussions?' + query, {
            credentials: 'same-origin',
            cache: 'no-store',
            signal: controller.signal,
        })
            .then((response) => readJson<DiscussionResponse>(response))
            .then((result) => {
                if (controller.signal.aborted) return;
                setTotalCount(result.totalCount);
                const lastPage = Math.max(1, Math.ceil(result.totalCount / pageSize));
                if (page > lastPage) {
                    setPage(lastPage);
                    return;
                }
                setComments(result.comments);
                setRevisions(result.revisions);
                setAuthenticated(result.viewerAuthenticated);
                setCanComment(result.viewerCanComment);
                setLoading(false);
            })
            .catch(() => {
                if (controller.signal.aborted) return;
                setError('Could not load comments. Please try again.');
                setLoading(false);
            });
        return () => controller.abort();
    }, [signalId, sort, revisionId, refresh, page, pageSize]);

    function reload(resetToFirstPage = false) {
        fetchInBrowser.current = true;
        if (resetToFirstPage) setPage(1);
        setLoading(true);
        setError('');
        setRefresh((value) => value + 1);
    }

    const totalPages = Math.max(1, Math.min(Math.ceil(totalCount / pageSize), Math.floor(10000 / pageSize) + 1));
    const showPagination = totalCount > pageSize;

    function changePage(nextPage: number) {
        if (loading || nextPage === page || nextPage < 1 || nextPage > totalPages) return;
        fetchInBrowser.current = true;
        setLoading(true);
        setError('');
        setComments([]);
        setPage(nextPage);
    }

    function changePageSize(nextSize: CommentPageSize) {
        if (nextSize === pageSize || loading) return;
        fetchInBrowser.current = true;
        setLoading(true);
        setError('');
        setComments([]);
        setPage(1);
        setPageSize(nextSize);
    }

    const thread = useMemo(() => flattenDiscussionThreads(comments), [comments]);
    const revisionNumber = useMemo(
        () => new Map(revisions.map((revision) => [revision.id, revision.revisionNumber])),
        [revisions],
    );

    function clearDraft() {
        setComposerOpen(false);
        setActionError('');
        setContent('');
        setReplyTo(null);
        setIntentKey(crypto.randomUUID());
    }
    function startReply(comment: Comment) {
        if (!canComment) {
            requestHumanCommentLogin();
            return;
        }
        setComposerOpen(true);
        setReplyTo(comment);
        setContent('');
        setVisibility(canComment ? comment.visibility : 'private');
        setActionError('');
        setIntentKey(crypto.randomUUID());
    }
    function startNewThread() {
        if (!canComment) {
            requestHumanCommentLogin();
            return;
        }
        setComposerOpen(true);
        setReplyTo(null);
        setContent('');
        setVisibility('private');
        setActionError('');
        setIntentKey(crypto.randomUUID());
    }

    function draftPayload(): CreateSignalComment_Input {
        const shared = { content: content.trim(), visibility, idempotencyKey: intentKey };
        return replyTo
            ? { type: 'reply', parentCommentId: replyTo.id, ...shared }
            : { type: 'comment', signalId, ...(revisionId ? { signalRevisionId: revisionId } : {}), ...shared };
    }
    async function submitDraft(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!canComment || !content.trim() || busy) return;
        setActionError('');
        setBusy(true);
        try {
            // Public posts are authorized by the verified human owner session.
            // Agent-scoped sessions cannot take the human browser shortcut.
            await post('create', draftPayload());
            clearDraft();
            reload(true);
        } catch (cause) {
            setActionError(cause instanceof Error ? cause.message : 'Could not submit comment.');
        } finally {
            setBusy(false);
        }
    }
    async function mutate(action: 'vote' | 'delete' | 'report', payload: unknown) {
        if (busy) return;
        setBusy(true);
        setActionError('');
        try {
            await post(action, payload);
            reload();
        } catch (cause) {
            setActionError(cause instanceof Error ? cause.message : 'Action failed.');
        } finally {
            setBusy(false);
        }
    }

    function requestDelete(comment: Comment) {
        if (busy || !authenticated || !comment.mine || comment.deleted) return;
        setDeleteError('');
        setPendingDelete(comment);
    }

    function cancelDelete() {
        if (busy) return;
        setPendingDelete(null);
        setDeleteError('');
    }

    async function confirmDelete() {
        const selected = pendingDelete;
        if (!selected || busy || !authenticated || !selected.mine || selected.deleted) return;
        setBusy(true);
        setDeleteError('');
        try {
            await post('delete', { commentId: selected.id });
            // Keep the tombstone in place so threaded replies do not disappear.
            setComments((previous) =>
                previous.map((comment) =>
                    comment.id === selected.id ? { ...comment, deleted: true, content: null } : comment,
                ),
            );
            setPendingDelete(null);
        } catch (cause) {
            setDeleteError(cause instanceof Error ? cause.message : 'Could not delete comment. Please try again.');
        } finally {
            setBusy(false);
        }
    }

    const commentHandlers: DiscussionCommentHandlers = {
        reply: startReply,
        vote: (comment, action) => void mutate('vote', { commentId: comment.id, action }),
        remove: requestDelete,
        report: (comment) => void mutate('report', { commentId: comment.id, reason: 'unsafe' }),
    };

    function changeSort(value: Sort) {
        if (value === sort) return;
        setError('');
        setLoading(true);
        fetchInBrowser.current = true;
        setComments([]);
        setPage(1);
        setSort(value);
    }

    function changeRevision(value: string) {
        if (value === revisionId) return;
        setError('');
        setLoading(true);
        fetchInBrowser.current = true;
        setComments([]);
        setPage(1);
        setRevisionId(value);
    }

    return (
        <section className={`${catalogStyles.catalogLayout} ${styles.discussions}`} aria-label="Signal discussions">
            <DiscussionSidebar
                sort={sort}
                onSortChange={changeSort}
                revisionId={revisionId}
                revisions={revisions}
                onRevisionChange={changeRevision}
                canComment={canComment}
                composerOpen={composerOpen}
                onStartThread={startNewThread}
            />
            <div className={styles.discussionContent}>
                {error && (
                    <div className={styles.error}>
                        <p role="alert">{error}</p>
                        <Button
                            variant="secondary"
                            type="button"
                            loading={loading}
                            className={styles.minorButton}
                            onClick={() => reload()}
                            disabled={loading}
                        >
                            Retry
                        </Button>
                    </div>
                )}
                {actionError && !composerOpen && (
                    <p role="alert" className={styles.error}>
                        {actionError}
                    </p>
                )}
                {loading ? (
                    <p role="status" className={styles.loading}>
                        Loading comments…
                    </p>
                ) : (
                    <DiscussionCommentList
                        entries={thread}
                        revisionNumbers={revisionNumber}
                        handlers={commentHandlers}
                        authenticated={authenticated}
                        canComment={canComment}
                        busy={busy}
                        hasError={Boolean(error)}
                    />
                )}
                {!loading && !error && showPagination && (
                    <div className={catalogStyles.paginationSlot}>
                        <SignalPagination
                            currentPage={page}
                            totalPages={totalPages}
                            pageSize={pageSize}
                            pageSizeOptions={COMMENT_PAGE_SIZES}
                            hasNextPage={page < totalPages}
                            isFetching={loading}
                            ariaLabel="Comment pages"
                            pageSizeLabel="Comments per page"
                            onPageChange={changePage}
                            onPageSizeChange={changePageSize}
                        />
                    </div>
                )}
            </div>
            {composerOpen && (
                <DiscussionComposerDialog
                    label={replyTo ? 'Reply to discussion comment' : 'Write a discussion comment'}
                    busy={busy}
                    onClose={clearDraft}
                >
                    <DiscussionComposer
                        canComment={canComment}
                        replyTo={replyTo}
                        content={content}
                        visibility={visibility}
                        busy={busy}
                        onContentChange={(next) => {
                            setContent(next);
                            setIntentKey(crypto.randomUUID());
                        }}
                        onVisibilityChange={(next) => {
                            setVisibility(next);
                            setIntentKey(crypto.randomUUID());
                        }}
                        onSubmit={(event) => void submitDraft(event)}
                        onCancel={clearDraft}
                    />
                    {actionError && (
                        <p role="alert" className={styles.error}>
                            {actionError}
                        </p>
                    )}
                </DiscussionComposerDialog>
            )}
            {pendingDelete && (
                <DiscussionDeleteDialog
                    comment={pendingDelete}
                    busy={busy}
                    error={deleteError}
                    onConfirm={() => void confirmDelete()}
                    onCancel={cancelDelete}
                />
            )}
        </section>
    );
}
