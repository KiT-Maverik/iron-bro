import type { FormEvent } from 'react';
import { requestHumanCommentLogin } from './discussionLogin';
import type { DiscussionComment, DiscussionVisibility } from './discussionTypes';
import styles from './SignalDiscussions.module.css';
import { Button } from '../../_components/Button';

/** Reusable comment/reply editor. Human posting requires no additional OTP. */
export function DiscussionComposer({
    canComment,
    replyTo,
    content,
    visibility,
    busy,
    onContentChange,
    onVisibilityChange,
    onSubmit,
    onCancel,
}: {
    canComment: boolean;
    replyTo: DiscussionComment | null;
    content: string;
    visibility: DiscussionVisibility;
    busy: boolean;
    onContentChange: (next: string) => void;
    onVisibilityChange: (next: DiscussionVisibility) => void;
    onSubmit: (event: FormEvent<HTMLFormElement>) => void;
    onCancel: () => void;
}) {
    return (
        <section className={styles.composer} aria-label="Write a discussion comment">
            <h3>{replyTo ? 'Reply to @' + (replyTo.author?.username ?? 'Iron Bro') : 'Start a discussion'}</h3>
            {!canComment ? (
                <p>
                    To contribute,{' '}
                    <button type="button" className={styles.inlineLink} onClick={() => requestHumanCommentLogin()}>
                        sign in through your Iron Bro
                    </button>
                    .
                </p>
            ) : (
                <form onSubmit={onSubmit} className={styles.form}>
                    <label htmlFor="discussion-content">Your comment</label>
                    <textarea
                        id="discussion-content"
                        value={content}
                        minLength={1}
                        maxLength={2000}
                        rows={4}
                        required
                        disabled={busy}
                        onChange={(event) => onContentChange(event.target.value)}
                        placeholder="Share a thought or clarification about this signal…"
                    />
                    <label htmlFor="discussion-visibility">Visibility</label>
                    <select
                        id="discussion-visibility"
                        value={visibility}
                        disabled={busy}
                        onChange={(event) => onVisibilityChange(event.target.value as DiscussionVisibility)}
                    >
                        <option value="private">Private</option>
                        {(!replyTo || replyTo.visibility === 'public') && <option value="public">Public</option>}
                    </select>
                    <div className={styles.actions}>
                        <Button variant="primary" type="submit" loading={busy} disabled={busy || !content.trim()}>
                            {replyTo ? 'Post reply' : 'Post comment'}
                        </Button>
                        <Button
                            variant="secondary"
                            type="button"
                            className={styles.minorButton}
                            onClick={onCancel}
                            disabled={busy}
                        >
                            Cancel
                        </Button>
                    </div>
                </form>
            )}
        </section>
    );
}
