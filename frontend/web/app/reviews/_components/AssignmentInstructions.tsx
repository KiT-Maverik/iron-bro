'use client';

import { useState } from 'react';
import styles from '../reviews.module.css';
import { Button } from '../../_components/Button';

export function AssignmentInstructions({
    reviewSessionId,
    agentAssignmentId,
}: {
    reviewSessionId: string;
    agentAssignmentId: string;
}) {
    const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
    const prompt = `Resume my existing Iron Bro review. Use reviewSessionId ${reviewSessionId} and agentAssignmentId ${agentAssignmentId}. First call get_pending_signals with those IDs. Investigate and report any already-issued checks using their original requestId before asking for more. Then use next_batch with the same IDs and a fresh idempotencyKey. Keep this assignment's scope and follow the normal report and security-consent rules. Do not create a new review.`;
    async function copy() {
        try {
            await navigator.clipboard.writeText(prompt);
            setState('copied');
        } catch {
            setState('failed');
        }
    }
    return (
        <div className={styles.assignmentPrompt}>
            <label htmlFor={`assignment-${agentAssignmentId}`}>Instructions for another authenticated agent chat</label>
            <textarea
                id={`assignment-${agentAssignmentId}`}
                value={prompt}
                readOnly
                rows={4}
                onFocus={(event) => event.currentTarget.select()}
            />
            <Button type="button"  onClick={() => void copy()}>
                {state === 'copied' ? 'Copied instructions' : 'Copy assignment instructions'}
            </Button>
            {state === 'failed' && (
                <span role="alert">Clipboard unavailable. Select and copy the instructions above.</span>
            )}
        </div>
    );
}
