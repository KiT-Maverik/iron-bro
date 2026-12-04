'use client';

import { useRef, useState } from 'react';

import { PromptPreviewDialog } from './PromptPreviewDialog';
import { usePromptCopyFeedback } from './usePromptCopyFeedback';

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
    intro: string;
    description: string;
    copyLabel: string;
    closeLabel: string;
};

export function CopyAgentPromptButton({ action, previewAction }: { action: CopyAction; previewAction: PreviewAction }) {
    const { status, copy, reset } = usePromptCopyFeedback();
    const [manualPrompt, setManualPrompt] = useState<string | null>(null);
    const [previewPrompt, setPreviewPrompt] = useState('');
    const [previewOpen, setPreviewOpen] = useState(false);
    const dialogRef = useRef<HTMLDialogElement>(null);

    function buildPrompt() {
        return buildAgentOnboardingPrompt();
    }

    async function copyPrompt(prompt = buildPrompt()) {
        const copied = await copy(prompt);
        if (copied) {
            setManualPrompt(null);
        } else if (!dialogRef.current?.open) {
            setManualPrompt(prompt);
        }
    }

    function preview() {
        setPreviewPrompt(buildPrompt());
        reset();
        setPreviewOpen(true);
        dialogRef.current?.showModal();
    }

    return (
        <div className={styles.copyAction}>
            <button type="button" className={styles.primary} onClick={() => void copyPrompt()}>
                <span>
                    {status === 'copied' ? action.copiedLabel : status === 'failed' ? action.failedLabel : action.label}
                </span>
            </button>
            <button type="button" className={styles.secondaryPrompt} onClick={preview} aria-haspopup="dialog">
                {previewAction.label}
            </button>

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

            <PromptPreviewDialog
                dialogRef={dialogRef}
                title={previewAction.title}
                intro={previewAction.intro}
                description={previewAction.description}
                promptText={previewPrompt}
                promptTextLabel="Full Iron Bro introduction prompt"
                copyLabel={previewAction.copyLabel}
                copiedLabel={action.copiedLabel}
                closeLabel={previewAction.closeLabel}
                failedMessage={action.fallbackMessage}
                copyButtonClassName={styles.primary}
                status={status}
                onCopy={() => void copyPrompt(previewPrompt)}
                onClose={() => setPreviewOpen(false)}
            />
        </div>
    );
}
