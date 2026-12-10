import { requestHumanCommentLogin } from './discussionLogin';
import type { DiscussionComment, DiscussionCommentHandlers } from './discussionTypes';
import styles from './SignalDiscussions.module.css';

/** Comment vote score is upvotes minus downvotes, not the author's reputation. */
export function DiscussionCommentActions({
    comment,
    handlers,
    authenticated,
    canComment,
    disabled,
    busy,
}: {
    comment: DiscussionComment;
    handlers: DiscussionCommentHandlers;
    authenticated: boolean;
    canComment: boolean;
    disabled: boolean;
    busy: boolean;
}) {
    if (comment.deleted) return null;
    const votingDisabled = busy || !authenticated || comment.mine;
    return (
        <div className={styles.commentActions}>
            {comment.visibility === 'public' && (
                <div className={styles.voteActions}>
                    <span
                        className={styles.commentScore}
                        aria-label={`Comment score: ${comment.score} (upvotes minus downvotes)`}
                        title="Comment score · upvotes minus downvotes"
                    >
                        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                             strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M4 19h16M7 16v-5M12 16V6M17 16V9" />
                            <path d="M5 16h4v3H5zM10 16h4v3h-4zM15 16h4v3h-4z" />
                        </svg>
                        <span>{comment.score}</span>
                    </span>
                    <button
                        type="button"
                        className={styles.voteLink}
                        disabled={votingDisabled}
                        aria-label="Upvote comment"
                        aria-pressed={comment.myVote === 1}
                        onClick={() => handlers.vote(comment, comment.myVote === 1 ? 'clear' : 'up')}
                    >
                        Upvote
                    </button>
                    <button
                        type="button"
                        className={styles.voteLink}
                        disabled={votingDisabled}
                        aria-label="Downvote comment"
                        aria-pressed={comment.myVote === -1}
                        onClick={() => handlers.vote(comment, comment.myVote === -1 ? 'clear' : 'down')}
                    >
                        Downvote
                    </button>
                </div>
            )}
            <div className={styles.commentRightActions}>
                {authenticated && !comment.mine && comment.visibility === 'public' && (
                    <button
                        type="button"
                        className={styles.voteLink}
                        disabled={busy || disabled}
                        onClick={() => handlers.report(comment)}
                    >
                        Report
                    </button>
                )}
                <button
                    type="button"
                    className={styles.replyAction}
                    disabled={busy}
                    onClick={() => {
                        if (canComment) handlers.reply(comment);
                        else requestHumanCommentLogin(authenticated);
                    }}
                >
                    Reply
                </button>
                {authenticated && comment.mine && (
                    <button
                        type="button"
                        className={styles.deleteAction}
                        disabled={busy}
                        aria-label="Delete comment"
                        title="Delete comment"
                        onClick={() => handlers.remove(comment)}
                    >
                        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                             strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M3 6h18" />
                            <path d="M8 6V4h8v2" />
                            <path d="M19 6l-1 14H6L5 6" />
                            <path d="M10 10v6M14 10v6" />
                        </svg>
                    </button>
                )}
            </div>
        </div>
    );
}
