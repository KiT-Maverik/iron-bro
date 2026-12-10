import type { DiscussionCommentHandlers, DiscussionThreadEntry } from './discussionTypes';
import { DiscussionCommentActions } from './DiscussionCommentActions';
import { DiscussionCommentMeta } from './DiscussionCommentMeta';
import styles from './SignalDiscussions.module.css';

export function DiscussionCommentItem({
    entry,
    revisionNumbers,
    handlers,
    authenticated,
    disabled,
    busy,
}: {
    entry: DiscussionThreadEntry;
    revisionNumbers: ReadonlyMap<string, number>;
    handlers: DiscussionCommentHandlers;
    authenticated: boolean;
    disabled: boolean;
    busy: boolean;
}) {
    const { comment, depth } = entry;
    return (
        <li className={styles.comment} style={{ marginInlineStart: `${Math.min(depth, 3) * 16}px` }}>
            <DiscussionCommentMeta
                comment={comment}
                depth={depth}
                revisionNumber={comment.signalRevisionId ? revisionNumbers.get(comment.signalRevisionId) : undefined}
            />
            <p className={styles.content}>
                {comment.deleted ? 'This comment was removed.' : comment.content}
            </p>
            <DiscussionCommentActions
                comment={comment}
                handlers={handlers}
                authenticated={authenticated}
                disabled={disabled}
                busy={busy}
            />
        </li>
    );
}
