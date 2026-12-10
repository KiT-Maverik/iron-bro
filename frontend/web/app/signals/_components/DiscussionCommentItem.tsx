import type { CSSProperties } from 'react';
import { SidebarCard } from '../../_components/SidebarCard';
import type { DiscussionCommentHandlers, DiscussionThreadEntry } from './discussionTypes';
import { DiscussionCommentActions } from './DiscussionCommentActions';
import { DiscussionCommentMeta } from './DiscussionCommentMeta';
import styles from './SignalDiscussions.module.css';

export function DiscussionCommentItem({
    entry,
    revisionNumbers,
    handlers,
    authenticated,
    canComment,
    disabled,
    busy,
}: {
    entry: DiscussionThreadEntry;
    revisionNumbers: ReadonlyMap<string, number>;
    handlers: DiscussionCommentHandlers;
    authenticated: boolean;
    canComment: boolean;
    disabled: boolean;
    busy: boolean;
}) {
    const { comment, depth } = entry;
    return (
        <li
            className={styles.comment}
            style={{
                '--discussion-indent': `${Math.min(depth, 3) * 16}px`,
                '--discussion-indent-mobile': `${Math.min(depth, 3) * 8}px`,
            } as CSSProperties}
        >
            <SidebarCard className={styles.commentCard}>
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
                    canComment={canComment}
                    disabled={disabled}
                    busy={busy}
                />
            </SidebarCard>
        </li>
    );
}
