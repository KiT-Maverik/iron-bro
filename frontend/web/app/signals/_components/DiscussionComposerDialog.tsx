'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import styles from './SignalDiscussions.module.css';

/** Reusable native modal wrapper for creating a comment or replying to one. */
export function DiscussionComposerDialog({
    label,
    busy,
    onClose,
    children,
}: {
    label: string;
    busy: boolean;
    onClose: () => void;
    children: ReactNode;
}) {
    const dialogRef = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        if (!dialog.open) dialog.showModal();
        // Put the cursor where the author will write, not on the close icon.
        dialog.querySelector<HTMLTextAreaElement>('#discussion-content')?.focus();
        return () => {
            if (dialog.open) dialog.close();
        };
    }, []);

    return (
        <dialog
            ref={dialogRef}
            className={styles.composerDialog}
            aria-label={label}
            onCancel={(event) => {
                event.preventDefault();
                if (!busy) onClose();
            }}
        >
            <button
                type="button"
                className={styles.composerClose}
                aria-label="Close comment editor"
                title="Close"
                disabled={busy}
                onClick={onClose}
            >
                <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8"
                     strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 6 6 18M6 6l12 12" />
                </svg>
            </button>
            {children}
        </dialog>
    );
}
