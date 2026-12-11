'use client';

import { useEffect, useId, useRef } from 'react';
import type { DiscussionComment } from './discussionTypes';
import styles from './SignalDiscussions.module.css';
import { Button } from '../../_components/Button';

/**
 * Native modal dialog for a destructive comment action.
 * The caller owns the API request; this component owns only confirmation UI.
 */
export function DiscussionDeleteDialog({
    comment,
    busy,
    error,
    onConfirm,
    onCancel,
}: {
    comment: DiscussionComment;
    busy: boolean;
    error: string;
    onConfirm: () => void;
    onCancel: () => void;
}) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const titleId = useId();
    const descriptionId = useId();

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        if (!dialog.open) dialog.showModal();
        return () => {
            if (dialog.open) dialog.close();
        };
    }, []);

    return (
        <dialog
            ref={dialogRef}
            className={styles.deleteDialog}
            aria-labelledby={titleId}
            aria-describedby={descriptionId}
            onCancel={(event) => {
                event.preventDefault();
                if (!busy) onCancel();
            }}
        >
            <h2 id={titleId}>Delete comment?</h2>
            <p id={descriptionId}>
                Are you sure you want to delete this comment
                {comment.author ? ` by @${comment.author.username}` : ''}? The comment text will be removed, but the
                thread will remain visible.
            </p>
            {error && (
                <p className={styles.deleteError} role="alert">
                    {error}
                </p>
            )}
            <div className={styles.deleteDialogActions}>
                <Button variant="secondary" type="button" disabled={busy} autoFocus onClick={onCancel}>
                    No, keep it
                </Button>
                <Button
                    variant="danger"
                    type="button"
                    loading={busy}
                    className={styles.deleteConfirm}
                    disabled={busy}
                    onClick={onConfirm}
                >
                    Yes, delete
                </Button>
            </div>
        </dialog>
    );
}
