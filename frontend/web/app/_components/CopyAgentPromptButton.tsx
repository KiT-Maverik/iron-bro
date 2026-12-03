'use client';

import { useRef, useState } from 'react';

import { buildAgentOnboardingPrompt } from '../../content/agentOnboardingPrompt';
import styles from '../page.module.css';

type CopyAction = {
    label: string;
    copiedLabel: string;
    successMessage: string;
    failedLabel: string;
    fallbackMessage: string;
};

type PreviewAction = {
    label: string;
    title: string;
    introLead: string;
    intro: string;
    description: string;
    copyLabel: string;
    closeLabel: string;
};

export function CopyAgentPromptButton({
    action,
    previewAction,
    publicApiBaseUrl,
}: {
    action: CopyAction;
    previewAction: PreviewAction;
    publicApiBaseUrl: string | null;
}) {
    const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
    const [manualPrompt, setManualPrompt] = useState<string | null>(null);
    const [previewPrompt, setPreviewPrompt] = useState('');
    const [previewOpen, setPreviewOpen] = useState(false);
    const dialogRef = useRef<HTMLDialogElement>(null);

    function buildPrompt() {
        return buildAgentOnboardingPrompt({
            websiteOrigin: window.location.origin,
            publicApiBaseUrl,
        });
    }

    async function copyPrompt(prompt = buildPrompt()) {
        try {
            await navigator.clipboard.writeText(prompt);
            setManualPrompt(null);
            setStatus('copied');
        } catch {
            if (!previewOpen) {
                setManualPrompt(prompt);
            }
            setStatus('failed');
        }
    }

    function preview() {
        setPreviewPrompt(buildPrompt());
        setStatus('idle');
        setPreviewOpen(true);
        dialogRef.current?.showModal();
    }

    return (
        <div className={styles.copyAction}>
            <button type="button" className={styles.primary} onClick={() => void copyPrompt()}>
                <span>
                    {status === 'copied'
                        ? action.copiedLabel
                        : status === 'failed'
                          ? action.failedLabel
                          : action.label}
                </span>
                <span aria-hidden="true">{status === 'copied' ? '✓' : '⧉'}</span>
            </button>
            <button
                type="button"
                className={styles.secondaryPrompt}
                onClick={preview}
                aria-haspopup="dialog"
            >
                {previewAction.label}
            </button>

            {status === 'copied' && !previewOpen && (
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

            <dialog
                className={styles.promptDialog}
                ref={dialogRef}
                aria-labelledby="prompt-preview-title"
                aria-describedby="prompt-preview-intro prompt-preview-description"
                onClose={() => setPreviewOpen(false)}
            >
                <div className={styles.promptDialogHeader}>
                    <h2 id="prompt-preview-title" className={styles.promptDialogTitle}>
                        {previewAction.title}
                    </h2>
                    <button
                        type="button"
                        className={styles.promptDialogClose}
                        aria-label={previewAction.closeLabel}
                        onClick={() => dialogRef.current?.close()}
                    >
                        ×
                    </button>
                </div>
                <p id="prompt-preview-intro" className={styles.promptDialogIntro}>
                    <strong>{previewAction.introLead}</strong> {previewAction.intro}
                </p>
                <p id="prompt-preview-description" className={styles.promptDialogDescription}>
                    {previewAction.description}
                </p>
                {status === 'failed' && (
                    <p role="alert" className={styles.promptDialogError}>
                        {action.fallbackMessage}
                    </p>
                )}
                <textarea
                    className={styles.promptDialogText}
                    aria-label="Full Iron Bro introduction prompt"
                    value={previewPrompt}
                    readOnly
                    onFocus={(event) => event.currentTarget.select()}
                />
                <div className={styles.promptDialogActions}>
                    <button
                        type="button"
                        className={styles.primary}
                        onClick={() => void copyPrompt(previewPrompt)}
                    >
                        {status === 'copied' ? action.copiedLabel : previewAction.copyLabel}
                        <span aria-hidden="true">{status === 'copied' ? '✓' : '⧉'}</span>
                    </button>
                    {status === 'copied' && (
                        <span className={styles.copyStatus} role="status">
                            {action.successMessage}
                        </span>
                    )}
                </div>
            </dialog>
        </div>
    );
}
