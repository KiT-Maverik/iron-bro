'use client';

import { useId } from 'react';
import type { RefObject } from 'react';

import styles from './PromptPreviewDialog.module.css';
import { ModalDialog } from './ModalDialog';
import { Button } from './Button';

type PromptPreviewDialogProps = {
    dialogRef: RefObject<HTMLDialogElement | null>;
    title: string;
    intro?: string;
    description: string;
    promptText: string;
    promptTextLabel: string;
    copyLabel: string;
    copiedLabel: string;
    closeLabel: string;
    failedMessage: string;
    status: 'idle' | 'copied' | 'failed';
    copyButtonClassName: string;
    onCopy: () => void | Promise<void>;
    onClose?: () => void;
};

/** Shared preview from the homepage: same layout, native dialog and entrance animation. */
export function PromptPreviewDialog({
    dialogRef,
    title,
    intro,
    description,
    promptText,
    promptTextLabel,
    copyLabel,
    copiedLabel,
    closeLabel,
    failedMessage,
    status,
    copyButtonClassName,
    onCopy,
    onClose,
}: PromptPreviewDialogProps) {
    const titleId = useId();
    const introId = useId();
    const descriptionId = useId();

    return (
        <ModalDialog
            dialogRef={dialogRef}
            className={styles.dialog}
            labelledBy={titleId}
            describedBy={intro ? `${introId} ${descriptionId}` : descriptionId}
            title={title}
            headerClassName={styles.header}
            titleClassName={styles.title}
            closeClassName={styles.close}
            closeLabel={closeLabel}
            onClose={onClose}
        >
            {intro && (
                <p id={introId} className={styles.intro}>
                    {intro}
                </p>
            )}
            <p id={descriptionId} className={styles.description}>
                {description}
            </p>
            {status === 'failed' && (
                <p role="alert" className={styles.error}>
                    {failedMessage}
                </p>
            )}
            <textarea
                className={styles.promptText}
                aria-label={promptTextLabel}
                value={promptText}
                readOnly
                onFocus={(event) => event.currentTarget.select()}
            />
            <div className={styles.actions}>
                <Button
                    variant="primary"
                    type="button"
                    className={copyButtonClassName}
                    onClick={onCopy}
                    aria-label={status === 'copied' ? copiedLabel : copyLabel}
                >
                    <span className={styles.buttonLabels} aria-hidden="true">
                        <span className={styles.buttonLabel} data-visible={status !== 'copied'}>
                            {copyLabel}
                        </span>
                        <span className={styles.buttonLabel} data-visible={status === 'copied'}>
                            {copiedLabel}
                        </span>
                    </span>
                </Button>
                <span className={styles.srOnly} role="status">
                    {status === 'copied' ? copiedLabel : ''}
                </span>
            </div>
        </ModalDialog>
    );
}
