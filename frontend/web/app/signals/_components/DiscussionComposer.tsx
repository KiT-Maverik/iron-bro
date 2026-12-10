import type { FormEvent } from 'react';
import { requestLoginDialog } from '../../_components/loginDialogRequest';
import type { DiscussionComment, DiscussionVisibility } from './discussionTypes';
import styles from './SignalDiscussions.module.css';

/** Reusable comment/reply editor. Human posting requires no additional OTP. */
export function DiscussionComposer({
    authenticated,
    canPublishPublic,
    replyTo,
    content,
    visibility,
    busy,
    readOnly,
    onContentChange,
    onVisibilityChange,
    onSubmit,
    onCancel,
}: {
    authenticated: boolean;
    canPublishPublic: boolean;
    replyTo: DiscussionComment | null;
    content: string;
    visibility: DiscussionVisibility;
    busy: boolean;
    readOnly: boolean;
    onContentChange: (next: string) => void;
    onVisibilityChange: (next: DiscussionVisibility) => void;
    onSubmit: (event: FormEvent<HTMLFormElement>) => void;
    onCancel: () => void;
}) {
    return (
        <section className={styles.composer} aria-label="Write a discussion comment">
            <h3>{replyTo ? 'Reply to @' + (replyTo.author?.username ?? 'Iron Bro') : 'Start a discussion'}</h3>
            {!authenticated ? (
                <p>
                    To contribute,{' '}
                    <button type="button" className={styles.inlineLink} onClick={requestLoginDialog}>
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
                        {canPublishPublic && (!replyTo || replyTo.visibility === 'public') && (
                            <option value="public">Public</option>
                        )}
                    </select>
                    <div className={styles.actions}>
                        <button type="submit" disabled={busy || readOnly || !content.trim()}>
                            {busy ? 'Posting…' : replyTo ? 'Post reply' : 'Post comment'}
                        </button>
                        <button type="button" className={styles.minorButton} onClick={onCancel} disabled={busy}>
                            Cancel
                        </button>
                    </div>
                </form>
            )}
        </section>
    );
}
