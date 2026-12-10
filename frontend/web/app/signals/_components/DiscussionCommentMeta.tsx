import type { DiscussionComment } from './discussionTypes';
import styles from './SignalDiscussions.module.css';

function formatCommentDate(value: string) {
    const date = new Date(value);
    return `${String(date.getUTCDate()).padStart(2, '0')}/${String(date.getUTCMonth() + 1).padStart(2, '0')}/${date.getUTCFullYear()}`;
}

export function DiscussionCommentMeta({
    comment,
    depth,
    revisionNumber,
}: {
    comment: DiscussionComment;
    depth: number;
    revisionNumber?: number;
}) {
    return (
        <header className={styles.commentMeta}>
            <div className={styles.commentIdentity}>
                <strong>{comment.deleted ? 'Deleted comment' : comment.author ? '@' + comment.author.username : 'Iron Bro'}</strong>
                <time dateTime={comment.createdAt}>{formatCommentDate(comment.createdAt)}</time>
                {comment.visibility === 'private' && (
                    <span className={styles.privateBadge}>Private · owner only</span>
                )}
                {depth > 3 && <span>Nested reply</span>}
            </div>
            <span className={styles.revisionBadge}>
                {comment.signalRevisionId ? `Revision ${revisionNumber ?? 'earlier'}` : 'Signal-wide'}
            </span>
        </header>
    );
}
