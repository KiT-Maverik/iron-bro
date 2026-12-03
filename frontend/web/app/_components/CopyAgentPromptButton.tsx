'use client';

import { useState } from 'react';

import { buildAgentOnboardingPrompt } from '../../content/agentOnboardingPrompt';
import styles from '../page.module.css';

type CopyAction = {
    label: string;
    copiedLabel: string;
    successMessage: string;
    failedLabel: string;
    fallbackMessage: string;
};

export function CopyAgentPromptButton({
    action,
    publicApiBaseUrl,
}: {
    action: CopyAction;
    publicApiBaseUrl: string | null;
}) {
    const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
    const [manualPrompt, setManualPrompt] = useState<string | null>(null);

    async function copyPrompt() {
        const prompt = buildAgentOnboardingPrompt({
            websiteOrigin: window.location.origin,
            publicApiBaseUrl,
        });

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
            <button type="button" className={styles.primary} onClick={copyPrompt}>
                <span>
                    {status === 'copied'
                        ? action.copiedLabel
                        : status === 'failed'
                          ? action.failedLabel
                          : action.label}
                </span>
                <span aria-hidden="true">{status === 'copied' ? '✓' : '⧉'}</span>
            </button>
            {status === 'copied' && (
                <span className={styles.copyStatus} role="status">
                    {action.successMessage}
                </span>
            )}
            {manualPrompt && (
                <div className={styles.copyFallback}>
                    <p role="alert">{action.fallbackMessage}</p>
                    <textarea
                        aria-label="Agent onboarding prompt (copy manually)"
                        value={manualPrompt}
                        readOnly
                        onFocus={(event) => event.currentTarget.select()}
                    />
                </div>
            )}
        </div>
    );
}
