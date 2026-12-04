'use client';

import { useState } from 'react';

import { buildQaAgentPrompt } from '../../content/qaAgentPrompt';
import styles from './qa.module.css';

export function CopyQaPromptButton() {
    const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
    const [manualPrompt, setManualPrompt] = useState<string | null>(null);

    async function copyPrompt() {
        const prompt = buildQaAgentPrompt();
        try {
            await navigator.clipboard.writeText(prompt);
            setManualPrompt(null);
            setStatus('copied');
        } catch {
            setManualPrompt(prompt);
            setStatus('failed');
        }
    }

    return (
        <div className={styles.copyAction}>
            <button type="button" className={styles.copyButton} onClick={() => void copyPrompt()}>
                {status === 'copied' ? 'Copied!' : 'Copy prompt'}
            </button>
            <p className={styles.copyNote}>Don't want to read?<span>You talk with your agent</span></p>
            {status === 'copied' && <p className={styles.copyStatus} role="status">Prompt copied to clipboard.</p>}
            {status === 'failed' && manualPrompt && (
                <div className={styles.copyFallback}>
                    <p role="alert">Automatic copy unavailable. Select and copy the prompt below.</p>
                    <textarea
                        aria-label="Iron Bro Q&A prompt (copy manually)"
                        value={manualPrompt}
                        readOnly
                        onFocus={(event) => event.currentTarget.select()}
                    />
                </div>
            )}
        </div>
    );
}
