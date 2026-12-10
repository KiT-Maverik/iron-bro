import type { FormEvent } from 'react';
import type { CreateSignalComment_Input } from '@iron-bro/contracts/mcp';
import { requestLoginDialog } from '../../_components/loginDialogRequest';
import type { DiscussionComment, DiscussionVisibility, PendingDiscussionApproval } from './discussionTypes';
import { DiscussionApprovalReceipt } from './DiscussionApprovalReceipt';
import { DiscussionVerificationForm } from './DiscussionVerificationForm';
import styles from './SignalDiscussions.module.css';

/** Reusable comment/reply composer; all writes remain owned by its parent. */
export function DiscussionComposer({
    authenticated,
    replyTo,
    content,
    visibility,
    agentApproval,
    otp,
    pending,
    approval,
    busy,
    readOnly,
    onContentChange,
    onVisibilityChange,
    onAgentApprovalChange,
    onOtpChange,
    onSubmit,
    onVerify,
    onCancel,
    onCancelVerification,
    onDismissApproval,
}: {
    authenticated: boolean;
    replyTo: DiscussionComment | null;
    content: string;
    visibility: DiscussionVisibility;
    agentApproval: boolean;
    otp: string;
    pending: PendingDiscussionApproval | null;
    approval: { token: string; payload: CreateSignalComment_Input } | null;
    busy: boolean;
    readOnly: boolean;
    onContentChange: (next: string) => void;
    onVisibilityChange: (next: DiscussionVisibility) => void;
    onAgentApprovalChange: (next: boolean) => void;
    onOtpChange: (next: string) => void;
    onSubmit: (event: FormEvent<HTMLFormElement>) => void;
    onVerify: (event: FormEvent<HTMLFormElement>) => void;
    onCancel: () => void;
    onCancelVerification: () => void;
    onDismissApproval: () => void;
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
                    . Public threads remain readable without signing in.
                </p>
            ) : (
                <>
                    <p className={styles.muted}>
                        Do not share code, project or repository names, private paths, personal information,
                        credentials or review findings. Screening helps, but cannot guarantee anonymity.
                    </p>
                    <form onSubmit={onSubmit} className={styles.form}>
                        <label htmlFor="discussion-content">Your comment</label>
                        <textarea
                            id="discussion-content"
                            value={content}
                            minLength={1}
                            maxLength={2000}
                            rows={4}
                            required
                            disabled={Boolean(pending) || busy}
                            onChange={(event) => onContentChange(event.target.value)}
                            placeholder="Share a thought or clarification about this signal…"
                        />
                        <label htmlFor="discussion-visibility">Visibility</label>
                        <select
                            id="discussion-visibility"
                            value={visibility}
                            disabled={Boolean(pending) || busy}
                            onChange={(event) => onVisibilityChange(event.target.value as DiscussionVisibility)}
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
                                        onChange={(event) => onAgentApprovalChange(event.target.checked)}
                                    />
                                    Issue a one-use approval for my agent to publish, instead of posting now
                                </label>
                            </div>
                        )}
                        <div className={styles.actions}>
                            <button type="submit" disabled={busy || readOnly || Boolean(pending) || !content.trim()}>
                                {busy
                                    ? 'Working…'
                                    : visibility === 'public'
                                      ? 'Request human confirmation'
                                      : 'Post privately'}
                            </button>
                            <button
                                type="button"
                                className={styles.minorButton}
                                onClick={onCancel}
                                disabled={busy || Boolean(pending)}
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                    {pending && (
                        <DiscussionVerificationForm
                            pending={pending}
                            otp={otp}
                            busy={busy}
                            onOtpChange={onOtpChange}
                            onVerify={onVerify}
                            onCancel={onCancelVerification}
                        />
                    )}
                    {approval && <DiscussionApprovalReceipt approval={approval} onDismiss={onDismissApproval} />}
                </>
            )}
        </section>
    );
}
