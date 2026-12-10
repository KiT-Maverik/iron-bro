import type { CreateSignalComment_Input } from '@iron-bro/contracts/mcp';
import styles from './SignalDiscussions.module.css';

export function DiscussionApprovalReceipt({
    approval,
    onDismiss,
}: {
    approval: { token: string; payload: CreateSignalComment_Input };
    onDismiss: () => void;
}) {
    return (
        <div className={styles.approval} role="status">
            <h4>One-use agent publication approval</h4>
            <p>
                Copy the token and supply it to your Iron Bro using{' '}
                <code>create_signal_comment</code> with this exact draft.
                It expires in ten minutes and cannot authorize changes.
            </p>
            <label htmlFor="discussion-approval-token">Public consent token</label>
            <textarea id="discussion-approval-token" readOnly rows={2} value={approval.token} />
            <label htmlFor="discussion-approval-json">Approved MCP input</label>
            <textarea
                id="discussion-approval-json"
                readOnly
                rows={6}
                value={JSON.stringify({ ...approval.payload, publicConsentToken: approval.token }, null, 2)}
            />
            <button type="button" onClick={onDismiss}>Dismiss approval</button>
        </div>
    );
}
