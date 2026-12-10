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
        <div className={styles.commentMeta}>
            <strong>{comment.deleted ? 'Deleted comment' : comment.author ? '@' + comment.author.username : 'Iron Bro'}</strong>
            <span className={styles.visibility}>
                {comment.visibility === 'public' ? 'Public' : 'Private · owner only'}
            </span>
            <time dateTime={comment.createdAt}>{formatCommentDate(comment.createdAt)}</time>
            <span>{comment.signalRevisionId ? `Revision ${revisionNumber ?? 'earlier'}` : 'Signal-wide'}</span>
            {depth > 3 && <span>Nested reply</span>}
        </div>
    );
}
