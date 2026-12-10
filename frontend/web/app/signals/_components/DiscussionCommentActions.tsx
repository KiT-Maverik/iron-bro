import type { DiscussionComment, DiscussionCommentHandlers } from './discussionTypes';
import styles from './SignalDiscussions.module.css';

export function DiscussionCommentActions({
    comment,
    handlers,
    authenticated,
    disabled,
    busy,
}: {
    comment: DiscussionComment;
    handlers: DiscussionCommentHandlers;
    authenticated: boolean;
    disabled: boolean;
    busy: boolean;
}) {
    if (comment.deleted) return null;
    const actionsDisabled = busy || disabled;
    return (
        <div className={styles.actions}>
            {comment.visibility === 'public' && (
                <>
                    <button
                        type="button"
                        disabled={actionsDisabled || !authenticated || comment.mine}
                        aria-label="Upvote comment"
                        aria-pressed={comment.myVote === 1}
                        onClick={() => handlers.vote(comment, comment.myVote === 1 ? 'clear' : 'up')}
                    >
                        ▲
                    </button>
                    <span aria-label={`Score ${comment.score}`}>{comment.score}</span>
                    <button
                        type="button"
                        disabled={actionsDisabled || !authenticated || comment.mine}
                        aria-label="Downvote comment"
                        aria-pressed={comment.myVote === -1}
                        onClick={() => handlers.vote(comment, comment.myVote === -1 ? 'clear' : 'down')}
                    >
                        ▼
                    </button>
                </>
            )}
            {authenticated && (
                <>
                    <button type="button" disabled={busy} onClick={() => handlers.reply(comment)}>
                        Reply
                    </button>
                    {comment.mine && (
                        <button type="button" disabled={actionsDisabled} onClick={() => handlers.remove(comment)}>
                            Delete
                        </button>
                    )}
                    {!comment.mine && comment.visibility === 'public' && (
                        <button type="button" disabled={actionsDisabled} onClick={() => handlers.report(comment)}>
                            Report
                        </button>
                    )}
                </>
            )}
        </div>
    );
}
