'use client';

import { useRef, useState } from 'react';

import { PromptPreviewDialog } from './PromptPreviewDialog';
import { usePromptCopyFeedback } from './usePromptCopyFeedback';

import styles from './PagePromptControls.module.css';
import { Button } from './Button';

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
    const { status, copy, reset } = usePromptCopyFeedback();
    const [showManualCopy, setShowManualCopy] = useState(false);
    const dialogRef = useRef<HTMLDialogElement>(null);

    async function copyPrompt() {
        const copied = await copy(promptText);
        setShowManualCopy(!copied && !dialogRef.current?.open);
    }

    function openPreview() {
        reset();
        setShowManualCopy(false);
        dialogRef.current?.showModal();
    }

    return (
        <div className={styles.controls}>
            <Button variant="primary" className={styles.copyButton} type="button" onClick={() => void copyPrompt()}>
                {status === 'copied' ? labels.copiedButton : labels.copyButton}
            </Button>
            <div className={styles.note}>
                <p>{labels.noteLine1}</p>
                <p>{labels.noteLine2}</p>
            </div>
            <Button
                variant="secondary"
                className={styles.previewButton}
                type="button"
                aria-haspopup="dialog"
                onClick={openPreview}
            >
                {labels.previewButton}
            </Button>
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

            <PromptPreviewDialog
                dialogRef={dialogRef}
                title={labels.previewTitle}
                description={labels.previewDescription}
                promptText={promptText}
                promptTextLabel={labels.promptTextLabel}
                copyLabel={labels.modalCopyButton}
                copiedLabel={labels.copiedButton}
                closeLabel={labels.closeButton}
                failedMessage={labels.failedMessage}
                status={status}
                copyButtonClassName={styles.copyButton}
                onCopy={() => void copyPrompt()}
            />
        </div>
    );
}
