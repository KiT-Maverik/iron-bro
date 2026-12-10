'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import type { CreateSignalComment_Input } from '@iron-bro/contracts/mcp';
import type {
    DiscussionComment,
    DiscussionCommentHandlers,
    DiscussionResponse,
    DiscussionRevision,
    DiscussionSort,
    DiscussionVisibility,
    PendingDiscussionApproval,
} from './discussionTypes';
import { DISCUSSION_PAGE_SIZE } from './discussionTypes';
import { flattenDiscussionThreads } from './discussionThreads';
import { createDiscussionDemo, withDemoInteractions } from './discussionDemo';
import { DiscussionSidebar } from './DiscussionSidebar';
import { DiscussionCommentList } from './DiscussionCommentList';
import { DiscussionComposer } from './DiscussionComposer';
import { DiscussionComposerDialog } from './DiscussionComposerDialog';
import { DiscussionDeleteDialog } from './DiscussionDeleteDialog';
import catalogStyles from '../signals.module.css';
import styles from './SignalDiscussions.module.css';

export type { DiscussionResponse } from './discussionTypes';
export { flattenDiscussionThreads } from './discussionThreads';

type Visibility = DiscussionVisibility;
type Sort = DiscussionSort;
type Comment = DiscussionComment;
type Revision = DiscussionRevision;
type PostResponse = { code?: string; message?: string };
type PendingApproval = PendingDiscussionApproval;
const LIMIT = DISCUSSION_PAGE_SIZE;

async function readJson<T>(response: Response): Promise<T> {
    const payload: unknown = await response.json().catch(() => ({}));
    if (!response.ok) {
        const error = payload && typeof payload === 'object' ? (payload as PostResponse) : {};
        throw new Error([error.code, error.message].filter(Boolean).join(': ') || 'Discussion request failed.');
    }
    return payload as T;
}

async function post<T>(action: string, payload: unknown, humanStepUpToken?: string): Promise<T> {
    return readJson<T>(
        await fetch('/api/discussions', {
            method: 'POST',
            credentials: 'same-origin',
            cache: 'no-store',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ action, payload, ...(humanStepUpToken ? { humanStepUpToken } : {}) }),
        }),
    );
}

export function SignalDiscussions({
    signalId,
    initialDiscussion = null,
    discussionDemo = false,
}: {
    signalId: string;
    initialDiscussion?: DiscussionResponse | null;
    discussionDemo?: boolean;
}) {
    const [comments, setComments] = useState<Comment[]>(initialDiscussion?.comments ?? []);
    const [revisions, setRevisions] = useState<Revision[]>(initialDiscussion?.revisions ?? []);
    const [cursor, setCursor] = useState<string | null>(initialDiscussion?.nextCursor ?? null);
    const [authenticated, setAuthenticated] = useState(initialDiscussion?.viewerAuthenticated ?? false);
    // First-page comments arrive with SSR. Revalidate only when the user changes
    // a filter or requests a refresh; avoid a redundant Strict Mode effect fetch.
    const fetchInBrowser = useRef(initialDiscussion === null);
    const [sort, setSort] = useState<Sort>('newest');
    const [revisionId, setRevisionId] = useState('');
    const [refresh, setRefresh] = useState(0);
    const [loading, setLoading] = useState(initialDiscussion === null);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState('');
    const [actionError, setActionError] = useState('');
    const [busy, setBusy] = useState(false);
    const [composerOpen, setComposerOpen] = useState(false);
    const [content, setContent] = useState('');
    const [visibility, setVisibility] = useState<Visibility>('private');
    const [replyTo, setReplyTo] = useState<Comment | null>(null);
    const [agentApproval, setAgentApproval] = useState(false);
    const [pending, setPending] = useState<PendingApproval | null>(null);
    const [otp, setOtp] = useState('');
    const [approval, setApproval] = useState<{ token: string; payload: CreateSignalComment_Input } | null>(null);
    const [intentKey, setIntentKey] = useState('');
    const [pendingDelete, setPendingDelete] = useState<Comment | null>(null);
    const [deleteError, setDeleteError] = useState('');
    const [demoDeletedIds, setDemoDeletedIds] = useState<ReadonlySet<string>>(() => new Set());
    const [demoVotes, setDemoVotes] = useState<ReadonlyMap<string, { score: number; myVote: -1 | 0 | 1 }>>(
        () => new Map(),
    );

    useEffect(() => {
        if (discussionDemo || !fetchInBrowser.current) return;
        const controller = new AbortController();
        const query = new URLSearchParams({ signalId, sort, limit: String(LIMIT) });
        if (revisionId) query.set('revisionId', revisionId);
        void fetch('/api/discussions?' + query, {
            credentials: 'same-origin',
            cache: 'no-store',
            signal: controller.signal,
        })
            .then((response) => readJson<DiscussionResponse>(response))
            .then((result) => {
                if (controller.signal.aborted) return;
                setComments(result.comments);
                setCursor(result.nextCursor);
                setRevisions(result.revisions);
                setAuthenticated(result.viewerAuthenticated);
            })
            .catch(() => {
                if (!controller.signal.aborted) setError('Could not load comments. Please try again.');
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });
        return () => controller.abort();
    }, [signalId, sort, revisionId, refresh, discussionDemo]);

    function reload() {
        if (discussionDemo) {
            const firstPage = createDiscussionDemo(signalId, sort, revisionId);
            setComments(withDemoInteractions(firstPage.comments, demoDeletedIds, demoVotes));
            setCursor(firstPage.nextCursor);
            setError('');
            setLoading(false);
            return;
        }
        fetchInBrowser.current = true;
        setLoading(true);
        setError('');
        setRefresh((value) => value + 1);
    }

    const loadMore = useCallback(async () => {
        if (!cursor || loadingMore) return;
        setLoadingMore(true);
        setError('');
        try {
            const query = new URLSearchParams({ signalId, sort, limit: String(LIMIT), cursor });
            if (revisionId) query.set('revisionId', revisionId);
            const next = discussionDemo
                ? createDiscussionDemo(signalId, sort, revisionId, cursor)
                : await readJson<DiscussionResponse>(
                      await fetch('/api/discussions?' + query, {
                          credentials: 'same-origin',
                          cache: 'no-store',
                      }),
                  );
            setComments((prev) => {
                const seen = new Set(prev.map((comment) => comment.id));
                const additions = next.comments.filter((comment) => !seen.has(comment.id));
                return [
                    ...prev,
                    ...(discussionDemo ? withDemoInteractions(additions, demoDeletedIds, demoVotes) : additions),
                ];
            });
            setCursor(next.nextCursor);
        } catch {
            setError('Could not load more comments. Please try again.');
        } finally {
            setLoadingMore(false);
        }
    }, [cursor, loadingMore, signalId, sort, revisionId, discussionDemo, demoDeletedIds, demoVotes]);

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
        setPending(null);
        setOtp('');
        setApproval(null);
        setIntentKey(crypto.randomUUID());
    }
    function startReply(comment: Comment) {
        setComposerOpen(true);
        setReplyTo(comment);
        setContent('');
        setVisibility(comment.visibility);
        setAgentApproval(false);
        setActionError('');
        setPending(null);
        setOtp('');
        setApproval(null);
        setIntentKey(crypto.randomUUID());
    }
    function startNewThread() {
        setComposerOpen(true);
        setReplyTo(null);
        setContent('');
        setVisibility('private');
        setAgentApproval(false);
        setActionError('');
        setPending(null);
        setOtp('');
        setApproval(null);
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
        if (discussionDemo || !content.trim() || busy) return;
        setActionError('');
        setBusy(true);
        const payload = draftPayload();
        try {
            if (visibility === 'public') {
                const challenge = await post<{ challengeId: string }>('challenge', { payload });
                setPending({ payload, challengeId: challenge.challengeId, agentApproval });
                setOtp('');
            } else {
                await post('create', payload);
                clearDraft();
                reload();
            }
        } catch (cause) {
            setActionError(cause instanceof Error ? cause.message : 'Could not submit comment.');
        } finally {
            setBusy(false);
        }
    }
    async function verifyHuman(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (discussionDemo || !pending || busy) return;
        setActionError('');
        setBusy(true);
        try {
            const verified = await post<{ stepUpToken: string }>('verify', {
                payload: pending.payload,
                challengeId: pending.challengeId,
                code: otp,
            });
            if (pending.agentApproval) {
                const approved = await post<{ publicConsentToken: string }>(
                    'approve',
                    pending.payload,
                    verified.stepUpToken,
                );
                setApproval({ token: approved.publicConsentToken, payload: pending.payload });
                setPending(null);
                setOtp('');
                setContent('');
            } else {
                await post('create', pending.payload, verified.stepUpToken);
                clearDraft();
                reload();
            }
        } catch (cause) {
            setActionError(cause instanceof Error ? cause.message : 'Verification or publication failed.');
        } finally {
            setBusy(false);
        }
    }
    async function mutate(action: 'vote' | 'delete' | 'report', payload: unknown) {
        if (discussionDemo || busy) return;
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
            if (!discussionDemo) await post('delete', { commentId: selected.id });
            else setDemoDeletedIds((previous) => new Set([...previous, selected.id]));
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

    function voteComment(comment: Comment, action: 'up' | 'down' | 'clear') {
        if (!discussionDemo) {
            void mutate('vote', { commentId: comment.id, action });
            return;
        }
        if (busy || !authenticated || comment.deleted || comment.mine || comment.visibility !== 'public') return;
        const nextVote = action === 'up' ? 1 : action === 'down' ? -1 : 0;
        const score = comment.score + nextVote - comment.myVote;
        setDemoVotes((previous) => new Map(previous).set(comment.id, { score, myVote: nextVote }));
        setComments((previous) =>
            previous.map((entry) => (entry.id === comment.id ? { ...entry, score, myVote: nextVote } : entry)),
        );
    }

    const commentHandlers: DiscussionCommentHandlers = {
        reply: startReply,
        vote: voteComment,
        remove: requestDelete,
        report: (comment) => void mutate('report', { commentId: comment.id, reason: 'unsafe' }),
    };

    function changeSort(value: Sort) {
        if (value === sort) return;
        setError('');
        if (discussionDemo) {
            const page = createDiscussionDemo(signalId, value, revisionId);
            setComments(withDemoInteractions(page.comments, demoDeletedIds, demoVotes));
            setCursor(page.nextCursor);
        } else {
            setLoading(true);
            fetchInBrowser.current = true;
            setComments([]);
            setCursor(null);
        }
        setSort(value);
    }

    function changeRevision(value: string) {
        if (value === revisionId) return;
        setError('');
        if (discussionDemo) {
            const page = createDiscussionDemo(signalId, sort, value);
            setComments(withDemoInteractions(page.comments, demoDeletedIds, demoVotes));
            setCursor(page.nextCursor);
        } else {
            setLoading(true);
            fetchInBrowser.current = true;
            setComments([]);
            setCursor(null);
        }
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
                authenticated={authenticated}
                composerOpen={composerOpen}
                onStartThread={startNewThread}
            />
            <div className={styles.discussionContent}>
                {discussionDemo && (
                    <p className={styles.demoNote} role="status">
                        Preview comments — development-only sample data. Votes and deletions are simulated locally; nothing is sent to the backend.
                    </p>
                )}
                {error && (
                    <div className={styles.error}>
                        <p role="alert">{error}</p>
                        <button type="button" className={styles.minorButton} onClick={reload} disabled={loading}>
                            Retry
                        </button>
                    </div>
                )}
                {actionError && !composerOpen && (
                    <p role="alert" className={styles.error}>
                        {actionError}
                    </p>
                )}
                {loading ? (
                    <p role="status" className={styles.loading}>Loading comments…</p>
                ) : (
                    <DiscussionCommentList
                        entries={thread}
                        revisionNumbers={revisionNumber}
                        handlers={commentHandlers}
                        authenticated={authenticated}
                        disabled={discussionDemo}
                        busy={busy}
                        hasError={Boolean(error)}
                        hasNextPage={Boolean(cursor)}
                        loadingMore={loadingMore}
                        onLoadMore={() => void loadMore()}
                    />
                )}
            </div>
            {composerOpen && (
                <DiscussionComposerDialog
                    label={replyTo ? 'Reply to discussion comment' : 'Write a discussion comment'}
                    busy={busy}
                    onClose={clearDraft}
                >
                    <DiscussionComposer
                        authenticated={authenticated}
                        replyTo={replyTo}
                        content={content}
                        visibility={visibility}
                        agentApproval={agentApproval}
                        otp={otp}
                        pending={pending}
                        approval={approval}
                        busy={busy}
                        readOnly={discussionDemo}
                        onContentChange={(next) => {
                            setContent(next);
                            setIntentKey(crypto.randomUUID());
                        }}
                        onVisibilityChange={(next) => {
                            setVisibility(next);
                            setIntentKey(crypto.randomUUID());
                        }}
                        onAgentApprovalChange={setAgentApproval}
                        onOtpChange={setOtp}
                        onSubmit={(event) => void submitDraft(event)}
                        onVerify={(event) => void verifyHuman(event)}
                        onCancel={clearDraft}
                        onCancelVerification={() => {
                            setPending(null);
                            setOtp('');
                        }}
                        onDismissApproval={() => {
                            setApproval(null);
                            setIntentKey(crypto.randomUUID());
                        }}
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
