'use client';

import { useId, useRef, useState } from 'react';

import styles from './PagePromptControls.module.css';

export type PagePromptLabels = {
    copyButton: string;
    copiedButton: string;
    previewButton: string;
    noteLine1: string;
    noteLine2: string;
    previewTitle: string;
    previewDescription: string;
    modalCopyButton: string;
    closeButton: string;
    successMessage: string;
    failedMessage: string;
    promptTextLabel: string;
};

const defaultLabels: PagePromptLabels = {
    copyButton: 'Copy prompt',
    copiedButton: 'Copied!',
    previewButton: 'Preview prompt',
    noteLine1: "Don't want to read?",
    noteLine2: 'Talk with your agent.',
    previewTitle: 'Your agent prompt',
    previewDescription: 'This is the complete text your agent will receive.',
    modalCopyButton: 'Copy this prompt',
    closeButton: 'Close preview',
    successMessage: 'Prompt copied to clipboard.',
    failedMessage: 'Automatic copying is unavailable. Select and copy the text below.',
    promptTextLabel: 'Full prompt text',
};

type PagePromptControlsProps = {
    promptText: string;
    labels?: Partial<PagePromptLabels>;
};

/** Reusable page CTA with browser clipboard fallback and an accessible native dialog. */
export function PagePromptControls({ promptText, labels: overrides }: PagePromptControlsProps) {
    const labels = { ...defaultLabels, ...overrides };
    const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
    const [showManualCopy, setShowManualCopy] = useState(false);
    const [previewOpen, setPreviewOpen] = useState(false);
    const dialogRef = useRef<HTMLDialogElement>(null);
    const dialogTitleId = useId();
    const dialogDescriptionId = useId();

    async function copyPrompt() {
        try {
            await navigator.clipboard.writeText(promptText);
            setStatus('copied');
            setShowManualCopy(false);
        } catch {
            setStatus('failed');
            setShowManualCopy(!dialogRef.current?.open);
        }
    }

    function openPreview() {
        setStatus('idle');
        setShowManualCopy(false);
        dialogRef.current?.showModal();
        setPreviewOpen(true);
    }

    return (
        <div className={styles.controls}>
            <button className={styles.copyButton} type="button" onClick={() => void copyPrompt()}>
                {status === 'copied' ? labels.copiedButton : labels.copyButton}
            </button>
            <div className={styles.note}>
                <p>{labels.noteLine1}</p>
                <p>{labels.noteLine2}</p>
            </div>
            <button className={styles.previewButton} type="button" aria-haspopup="dialog" onClick={openPreview}>
                {labels.previewButton}
            </button>
            {status === 'copied' && !previewOpen && (
                <p className={styles.status} role="status">{labels.successMessage}</p>
            )}
            {showManualCopy && (
                <div className={styles.fallback}>
                    <p role="alert">{labels.failedMessage}</p>
                    <textarea
                        aria-label={labels.promptTextLabel}
                        value={promptText}
                        readOnly
                        onFocus={(event) => event.currentTarget.select()}
                    />
                </div>
            )}

            <dialog
                className={styles.modal}
                ref={dialogRef}
                aria-labelledby={dialogTitleId}
                aria-describedby={dialogDescriptionId}
                onClose={() => setPreviewOpen(false)}
            >
                <div className={styles.modalHeading}>
                    <h2 id={dialogTitleId}>{labels.previewTitle}</h2>
                    <button
                        type="button"
                        aria-label={labels.closeButton}
                        className={styles.closeButton}
                        onClick={() => dialogRef.current?.close()}
                    >
                        ×
                    </button>
                </div>
                <p className={styles.modalDescription} id={dialogDescriptionId}>{labels.previewDescription}</p>
                {status === 'failed' && <p role="alert" className={styles.error}>{labels.failedMessage}</p>}
                <textarea
                    className={styles.modalText}
                    aria-label={labels.promptTextLabel}
                    value={promptText}
                    readOnly
                    onFocus={(event) => event.currentTarget.select()}
                />
                <div className={styles.modalActions}>
                    <button className={styles.copyButton} type="button" onClick={() => void copyPrompt()}>
                        {status === 'copied' ? labels.copiedButton : labels.modalCopyButton}
                    </button>
                    {status === 'copied' && <span role="status">{labels.successMessage}</span>}
                </div>
            </dialog>
        </div>
    );
}
