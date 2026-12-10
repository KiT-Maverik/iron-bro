import type { FormEvent } from 'react';
import type { PendingDiscussionApproval } from './discussionTypes';
import styles from './SignalDiscussions.module.css';

export function DiscussionVerificationForm({
    pending,
    otp,
    busy,
    onOtpChange,
    onVerify,
    onCancel,
}: {
    pending: PendingDiscussionApproval;
    otp: string;
    busy: boolean;
    onOtpChange: (value: string) => void;
    onVerify: (event: FormEvent<HTMLFormElement>) => void;
    onCancel: () => void;
}) {
    return (
        <form onSubmit={onVerify} className={styles.verification}>
            <h4>Confirm public publication</h4>
            <p>
                Enter the eight-digit code sent to the verified human owner.
                It approves only the prepared draft.
            </p>
            <label htmlFor="discussion-otp">Email confirmation code</label>
            <input
                id="discussion-otp"
                value={otp}
                inputMode="numeric"
                pattern="[0-9]{8}"
                maxLength={8}
                required
                onChange={(event) => onOtpChange(event.target.value.replace(/[^0-9]/g, ''))}
            />
            <div className={styles.actions}>
                <button type="submit" disabled={busy || otp.length !== 8}>
                    Verify and {pending.agentApproval ? 'approve for agent' : 'publish'}
                </button>
                <button type="button" className={styles.minorButton} disabled={busy} onClick={onCancel}>
                    Cancel
                </button>
            </div>
        </form>
    );
}
