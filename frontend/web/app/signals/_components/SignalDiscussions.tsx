'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import type { CreateSignalComment_Input } from '@iron-bro/contracts/mcp';
import { EmptyState } from '../../_components/EmptyState';
import { SidebarCard, SidebarCardDivider, SidebarCardHeading } from '../../_components/SidebarCard';
import { requestLoginDialog } from '../../_components/loginDialogRequest';
import { createDiscussionDemo } from './discussionDemo';
import { FilterSelect } from './FilterSelect';
import catalogStyles from '../signals.module.css';
import styles from './SignalDiscussions.module.css';

type Visibility = 'private' | 'public';
type Sort = 'newest' | 'oldest' | 'top';
type Comment = {
    id: string;
    signalId: string;
    signalRevisionId: string | null;
    parentCommentId: string | null;
    visibility: Visibility;
    content: string | null;
    deleted: boolean;
    author: { username: string } | null;
    createdAt: string;
    updatedAt: string;
    score: number;
    myVote: -1 | 0 | 1;
    mine: boolean;
};
type Revision = { id: string; revisionNumber: number; publishedAt: string };
export type DiscussionResponse = {
    comments: Comment[];
    totalCount: number;
    publicCount: number;
    nextCursor: string | null;
    revisions: Revision[];
    viewerAuthenticated: boolean;
};
type PostResponse = { code?: string; message?: string };
type PendingApproval = { payload: CreateSignalComment_Input; challengeId: string; agentApproval: boolean };
const LIMIT = 40;

/** Format consistently in SSR and in the browser, regardless of local timezone. */
function formatCommentDate(value: string) {
    const date = new Date(value);
    return `${String(date.getUTCDate()).padStart(2, '0')}/${String(date.getUTCMonth() + 1).padStart(2, '0')}/${date.getUTCFullYear()}`;
}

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

/** Iterative, bounded indentation. Keeps orphan replies visible across cursor pages. */
export function flattenDiscussionThreads(comments: Comment[]) {
    const byId = new Map(comments.map((c) => [c.id, c]));
    const children = new Map<string, Comment[]>();
    const roots: Comment[] = [];
    for (const comment of comments) {
        if (comment.parentCommentId && comment.parentCommentId !== comment.id && byId.has(comment.parentCommentId)) {
            const list = children.get(comment.parentCommentId) ?? [];
            list.push(comment);
            children.set(comment.parentCommentId, list);
        } else roots.push(comment);
    }
    const result: { comment: Comment; depth: number }[] = [];
    const visited = new Set<string>();
    const walk = (root: Comment) => {
        const stack = [{ comment: root, depth: 0 }];
        while (stack.length) {
            const current = stack.pop()!;
            if (visited.has(current.comment.id)) continue;
            visited.add(current.comment.id);
            result.push(current);
            const next = children.get(current.comment.id) ?? [];
            for (let i = next.length - 1; i >= 0; i--) stack.push({ comment: next[i]!, depth: current.depth + 1 });
        }
    };
    roots.forEach(walk);
    comments.forEach((comment) => {
        if (!visited.has(comment.id)) walk(comment);
    });
    return result;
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
            setComments(createDiscussionDemo(signalId, sort, revisionId).comments);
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
            const next = await readJson<DiscussionResponse>(
                await fetch('/api/discussions?' + query, {
                    credentials: 'same-origin',
                    cache: 'no-store',
                }),
            );
            setComments((prev) => {
                const seen = new Set(prev.map((comment) => comment.id));
                return [...prev, ...next.comments.filter((comment) => !seen.has(comment.id))];
            });
            setCursor(next.nextCursor);
        } catch {
            setError('Could not load more comments. Please try again.');
        } finally {
            setLoadingMore(false);
        }
    }, [cursor, loadingMore, signalId, sort, revisionId]);

    const thread = useMemo(() => flattenDiscussionThreads(comments), [comments]);
    const revisionNumber = useMemo(
        () => new Map(revisions.map((revision) => [revision.id, revision.revisionNumber])),
        [revisions],
    );

    function clearDraft() {
        setComposerOpen(false);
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

    return (
        <section className={`${catalogStyles.catalogLayout} ${styles.discussions}`} aria-label="Signal discussions">
            <aside className={catalogStyles.sidebar} aria-label="Discussion controls">
                <SidebarCard>
                    <SidebarCardHeading>Sort by</SidebarCardHeading>
                    <SidebarCardDivider />
                    <FilterSelect
                        label="Comment order"
                        hideLabel
                        value={sort}
                        options={[
                            { value: 'newest', label: 'Newest' },
                            { value: 'oldest', label: 'Oldest' },
                            { value: 'top', label: 'Top voted' },
                        ]}
                        onChange={(value) => {
                            if (value === sort) return;
                            setError('');
                            if (discussionDemo) {
                                setComments(createDiscussionDemo(signalId, value as Sort, revisionId).comments);
                            } else {
                                setLoading(true);
                                fetchInBrowser.current = true;
                                setComments([]);
                                setCursor(null);
                            }
                            setSort(value as Sort);
                        }}
                    />
                </SidebarCard>
                <SidebarCard>
                    <SidebarCardHeading>Filter by</SidebarCardHeading>
                    <SidebarCardDivider />
                    <FilterSelect
                        label="Publication"
                        value={revisionId}
                        options={[
                            { value: '', label: 'All revisions' },
                            ...revisions.map((revision) => ({
                                value: revision.id,
                                label: `Revision ${revision.revisionNumber}`,
                            })),
                        ]}
                        onChange={(value) => {
                            if (value === revisionId) return;
                            setError('');
                            if (discussionDemo) {
                                setComments(createDiscussionDemo(signalId, sort, value).comments);
                            } else {
                                setLoading(true);
                                fetchInBrowser.current = true;
                                setComments([]);
                                setCursor(null);
                            }
                            setRevisionId(value);
                        }}
                    />
                </SidebarCard>
                <SidebarCard>
                    {authenticated ? (
                        <button
                            type="button"
                            className={catalogStyles.applyFilters}
                            disabled={composerOpen}
                            onClick={startNewThread}
                        >
                            Write a comment
                        </button>
                    ) : (
                        <button
                            type="button"
                            className={catalogStyles.applyFilters}
                            onClick={requestLoginDialog}
                        >
                            Sign in to comment
                        </button>
                    )}
                </SidebarCard>
            </aside>
            <div className={styles.discussionContent}>
                {discussionDemo && (
                    <p className={styles.demoNote} role="status">
                        Preview comments — development-only sample data. Posting and moderation are disabled.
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
                {actionError && (
                    <p role="alert" className={styles.error}>
                        {actionError}
                    </p>
                )}
                {loading ? (
                    <p role="status" className={styles.loading}>
                        Loading comments…
                    </p>
                ) : (
                    <>
                        {thread.length === 0 && !error && (
                            <EmptyState message="No comments yet" description="Start a thread about the signal." />
                        )}
                        <ol className={styles.commentList} hidden={thread.length === 0}>
                            {thread.map(({ comment, depth }) => (
                                <li
                                    key={comment.id}
                                    className={styles.comment}
                                    style={{ marginInlineStart: `${Math.min(depth, 3) * 16}px` }}
                                >
                                    <div className={styles.commentMeta}>
                                        {comment.deleted ? (
                                            <strong>Deleted comment</strong>
                                        ) : (
                                            <strong>{comment.author ? '@' + comment.author.username : 'Iron Bro'}</strong>
                                        )}
                                        <span className={styles.visibility}>
                                            {comment.visibility === 'public' ? 'Public' : 'Private · owner only'}
                                        </span>
                                        <span>{formatCommentDate(comment.createdAt)}</span>
                                        {comment.signalRevisionId ? (
                                            <span>
                                                Revision {revisionNumber.get(comment.signalRevisionId) ?? 'earlier'}
                                            </span>
                                        ) : (
                                            <span>Signal-wide</span>
                                        )}
                                        {depth > 3 && <span>Nested reply</span>}
                                    </div>
                                    <p className={styles.content}>
                                        {comment.deleted ? 'This comment was removed.' : comment.content}
                                    </p>
                                    {!comment.deleted && (
                                        <div className={styles.actions}>
                                            {comment.visibility === 'public' && (
                                                <>
                                                    <button
                                                        type="button"
                                                        disabled={busy || discussionDemo || !authenticated || comment.mine}
                                                        aria-label="Upvote comment"
                                                        aria-pressed={comment.myVote === 1}
                                                        onClick={() =>
                                                            void mutate('vote', {
                                                                commentId: comment.id,
                                                                action: comment.myVote === 1 ? 'clear' : 'up',
                                                            })
                                                        }
                                                    >
                                                        ▲
                                                    </button>
                                                    <span aria-label={`Score ${comment.score}`}>{comment.score}</span>
                                                    <button
                                                        type="button"
                                                        disabled={busy || discussionDemo || !authenticated || comment.mine}
                                                        aria-label="Downvote comment"
                                                        aria-pressed={comment.myVote === -1}
                                                        onClick={() =>
                                                            void mutate('vote', {
                                                                commentId: comment.id,
                                                                action: comment.myVote === -1 ? 'clear' : 'down',
                                                            })
                                                        }
                                                    >
                                                        ▼
                                                    </button>
                                                </>
                                            )}
                                            {authenticated && (
                                                <>
                                                    <button
                                                        type="button"
                                                        disabled={busy}
                                                        onClick={() => startReply(comment)}
                                                    >
                                                        Reply
                                                    </button>
                                                    {comment.mine && (
                                                        <button
                                                            type="button"
                                                            disabled={busy || discussionDemo}
                                                            onClick={() => void mutate('delete', { commentId: comment.id })}
                                                        >
                                                            Delete
                                                        </button>
                                                    )}
                                                    {!comment.mine && comment.visibility === 'public' && (
                                                        <button
                                                            type="button"
                                                            disabled={busy || discussionDemo}
                                                            onClick={() =>
                                                                void mutate('report', {
                                                                    commentId: comment.id,
                                                                    reason: 'unsafe',
                                                                })
                                                            }
                                                        >
                                                            Report
                                                        </button>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                    )}
                                </li>
                            ))}
                        </ol>
                        {cursor && (
                            <button
                                type="button"
                                className={styles.minorButton}
                                disabled={loadingMore}
                                onClick={() => void loadMore()}
                            >
                                {loadingMore ? 'Loading…' : 'Load more comments'}
                            </button>
                        )}
                    </>
                )}
                {composerOpen && (
                    <section className={styles.composer} aria-label="Write a discussion comment">
                        <h3>{replyTo ? 'Reply to @' + (replyTo.author?.username ?? 'Iron Bro') : 'Start a discussion'}</h3>
                        {!authenticated ? (
                            <p>
                                To contribute, <button type="button" className={styles.inlineLink} onClick={requestLoginDialog}>
                                sign in through your Iron Bro
                            </button>. Public
                                threads remain readable without signing in.
                            </p>
                        ) : (
                            <>
                                <p className={styles.muted}>
                                    Do not share code, project or repository names, private paths, personal information,
                                    credentials or review findings. Screening helps, but cannot guarantee anonymity.
                                </p>
                                <form onSubmit={(event) => void submitDraft(event)} className={styles.form}>
                                    <label htmlFor="discussion-content">Your comment</label>
                                    <textarea
                                        id="discussion-content"
                                        value={content}
                                        minLength={1}
                                        maxLength={2000}
                                        rows={4}
                                        required
                                        disabled={Boolean(pending) || busy}
                                        onChange={(e) => {
                                            setContent(e.target.value);
                                            setIntentKey(crypto.randomUUID());
                                        }}
                                        placeholder="Share a thought or clarification about this signal…"
                                    />
                                    <label htmlFor="discussion-visibility">Visibility</label>
                                    <select
                                        id="discussion-visibility"
                                        value={visibility}
                                        disabled={Boolean(pending) || busy}
                                        onChange={(e) => {
                                            setVisibility(e.target.value as Visibility);
                                            setIntentKey(crypto.randomUUID());
                                        }}
                                    >
                                        <option value="private">Private to the human owner</option>
                                        {(!replyTo || replyTo.visibility === 'public') && (
                                            <option value="public">Public under your Iron Bro pseudonym</option>
                                        )}
                                    </select>
                                    {visibility === 'public' && (
                                        <div className={styles.consent}>
                                            Public publication requires a fresh verified human OTP for this exact text.
                                            Agents cannot independently authorize disclosure.
                                            <label>
                                                <input
                                                    type="checkbox"
                                                    checked={agentApproval}
                                                    disabled={Boolean(pending) || busy}
                                                    onChange={(e) => setAgentApproval(e.target.checked)}
                                                />
                                                Issue a one-use approval for my agent to publish, instead of posting now
                                            </label>
                                        </div>
                                    )}
                                    <div className={styles.actions}>
                                        <button type="submit" disabled={busy || discussionDemo || Boolean(pending) || !content.trim()}>
                                            {busy
                                                ? 'Working…'
                                                : visibility === 'public'
                                                  ? 'Request human confirmation'
                                                  : 'Post privately'}
                                        </button>
                                        <button
                                            type="button"
                                            className={styles.minorButton}
                                            onClick={clearDraft}
                                            disabled={busy || Boolean(pending)}
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                                {pending && (
                                    <form onSubmit={(event) => void verifyHuman(event)} className={styles.verification}>
                                        <h4>Confirm public publication</h4>
                                        <p>
                                            Enter the eight-digit code sent to the verified human owner. It approves only
                                            the prepared draft.
                                        </p>
                                        <label htmlFor="discussion-otp">Email confirmation code</label>
                                        <input
                                            id="discussion-otp"
                                            value={otp}
                                            inputMode="numeric"
                                            pattern="[0-9]{8}"
                                            maxLength={8}
                                            required
                                            onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                                        />
                                        <div className={styles.actions}>
                                            <button type="submit" disabled={busy || otp.length !== 8}>
                                                Verify and {pending.agentApproval ? 'approve for agent' : 'publish'}
                                            </button>
                                            <button
                                                type="button"
                                                className={styles.minorButton}
                                                disabled={busy}
                                                onClick={() => {
                                                    setPending(null);
                                                    setOtp('');
                                                }}
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </form>
                                )}
                                {approval && (
                                    <div className={styles.approval} role="status">
                                        <h4>One-use agent publication approval</h4>
                                        <p>
                                            Copy the token and supply it to your Iron Bro using{' '}
                                            <code>create_signal_comment</code> with this exact draft. It expires in ten
                                            minutes and cannot authorize changes.
                                        </p>
                                        <label htmlFor="discussion-approval-token">Public consent token</label>
                                        <textarea id="discussion-approval-token" readOnly rows={2} value={approval.token} />
                                        <label htmlFor="discussion-approval-json">Approved MCP input</label>
                                        <textarea
                                            id="discussion-approval-json"
                                            readOnly
                                            rows={6}
                                            value={JSON.stringify(
                                                { ...approval.payload, publicConsentToken: approval.token },
                                                null,
                                                2,
                                            )}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setApproval(null);
                                                setIntentKey(crypto.randomUUID());
                                            }}
                                        >
                                            Dismiss approval
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                    </section>
                )}
            </div>
        </section>
    );
}
