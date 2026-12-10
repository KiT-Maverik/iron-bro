import { EmptyState } from '../../_components/EmptyState';
import type { DiscussionCommentHandlers, DiscussionThreadEntry } from './discussionTypes';
import { DiscussionCommentItem } from './DiscussionCommentItem';
import styles from './SignalDiscussions.module.css';

export function DiscussionCommentList({
    entries,
    revisionNumbers,
    handlers,
    authenticated,
    canComment,
    disabled,
    busy,
    hasError,
    hasNextPage,
    loadingMore,
    onLoadMore,
}: {
    entries: readonly DiscussionThreadEntry[];
    revisionNumbers: ReadonlyMap<string, number>;
    handlers: DiscussionCommentHandlers;
    authenticated: boolean;
    canComment: boolean;
    disabled: boolean;
    busy: boolean;
    hasError: boolean;
    hasNextPage: boolean;
    loadingMore: boolean;
    onLoadMore: () => void;
}) {
    return (
        <>
            {entries.length === 0 && !hasError && (
                <EmptyState message="No comments yet" description="Start a thread about the signal." />
            )}
            <ol className={styles.commentList} hidden={entries.length === 0}>
                {entries.map((entry) => (
                    <DiscussionCommentItem
                        key={entry.comment.id}
                        entry={entry}
                        revisionNumbers={revisionNumbers}
                        handlers={handlers}
                        authenticated={authenticated}
                        canComment={canComment}
                        disabled={disabled}
                        busy={busy}
                    />
                ))}
            </ol>
            {hasNextPage && (
                <button
                    type="button"
                    className={styles.minorButton}
                    disabled={loadingMore}
                    onClick={onLoadMore}
                >
                    {loadingMore ? 'Loading…' : 'Load more comments'}
                </button>
            )}
        </>
    );
}
