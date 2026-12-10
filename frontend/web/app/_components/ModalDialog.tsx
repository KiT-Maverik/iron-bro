'use client';

import type { KeyboardEvent, MouseEvent, ReactNode, RefObject, SyntheticEvent } from 'react';
import { isModalBackdropClick } from './modalBackdrop';
import styles from './ModalDialog.module.css';

export type ModalDialogRef = RefObject<HTMLDialogElement | null>;

type ModalCloseButtonProps = {
    dialogRef: ModalDialogRef;
    label: string;
    className?: string;
    buttonRef?: RefObject<HTMLButtonElement | null>;
    disabled?: boolean;
    onClick?: () => void;
};

/** Shared close action, usable in specialized dialog headers such as login. */
export function ModalCloseButton({ dialogRef, label, className, buttonRef, disabled, onClick }: ModalCloseButtonProps) {
    return (
        <button
            ref={buttonRef}
            type="button"
            className={[styles.close, className].filter(Boolean).join(' ')}
            aria-label={label}
            disabled={disabled}
            onClick={onClick ?? (() => dialogRef.current?.close())}
        >
            ×
        </button>
    );
}

type ModalDialogProps = {
    dialogRef: ModalDialogRef;
    labelledBy: string;
    describedBy?: string;
    title?: string;
    className?: string;
    headerClassName?: string;
    titleClassName?: string;
    closeClassName?: string;
    closeLabel?: string;
    dismissDisabled?: boolean;
    canDismiss?: () => boolean;
    onClose?: () => void;
    onCancel?: (event: SyntheticEvent<HTMLDialogElement>) => void;
    onKeyDown?: (event: KeyboardEvent<HTMLDialogElement>) => void;
    children: ReactNode;
};

/**
 * Native modal shell shared by account forms, prompt previews and authentication.
 * Escape comes from <dialog>, while backdrop clicks are detected separately from
 * clicks inside the dialog. The owner controls when showModal() is called.
 */
export function ModalDialog({
    dialogRef,
    labelledBy,
    describedBy,
    title,
    className,
    headerClassName,
    titleClassName,
    closeClassName,
    closeLabel = 'Close dialog',
    dismissDisabled = false,
    canDismiss,
    onClose,
    onCancel,
    onKeyDown,
    children,
}: ModalDialogProps) {
    const onClick = (event: MouseEvent<HTMLDialogElement>) => {
        if (
            !dismissDisabled &&
            (!canDismiss || canDismiss()) &&
            isModalBackdropClick(event.target, event.currentTarget, event.clientX, event.clientY)
        ) {
            dialogRef.current?.close();
        }
    };

    return (
        <dialog
            ref={dialogRef}
            className={[styles.dialog, className].filter(Boolean).join(' ')}
            aria-labelledby={labelledBy}
            aria-describedby={describedBy}
            aria-modal="true"
            onClick={onClick}
            onClose={onClose}
            onKeyDown={onKeyDown}
            onCancel={(event) => {
                if (dismissDisabled || (canDismiss && !canDismiss())) event.preventDefault();
                onCancel?.(event);
            }}
        >
            {title && (
                <div className={[styles.header, headerClassName].filter(Boolean).join(' ')}>
                    <h2 id={labelledBy} className={[styles.title, titleClassName].filter(Boolean).join(' ')}>
                        {title}
                    </h2>
                    <ModalCloseButton
                        dialogRef={dialogRef}
                        label={closeLabel}
                        className={closeClassName}
                        disabled={dismissDisabled}
                    />
                </div>
            )}
            {children}
        </dialog>
    );
}
