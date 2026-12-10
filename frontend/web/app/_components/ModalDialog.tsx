'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode, type RefObject, type SyntheticEvent } from 'react';
import { isModalBackdropClick, shouldDismissBackdropPress } from './modalBackdrop';
import styles from './ModalDialog.module.css';

export type ModalDialogRef = RefObject<HTMLDialogElement | null>;

const ERROR_DISPLAY_MS = 3_000;
const ERROR_TRANSITION_MS = 280;

/**
 * Consistent, short-lived modal errors. Keep the message mounted during exit so
 * the content beneath it moves up smoothly rather than jumping.
 */
export function useModalError() {
    const [error, setError] = useState('');
    const [errorClosing, setErrorClosing] = useState(false);

    useEffect(() => {
        if (!error) return;
        setErrorClosing(false);
        const hide = window.setTimeout(() => setErrorClosing(true), ERROR_DISPLAY_MS);
        const clear = window.setTimeout(() => {
            setError('');
            setErrorClosing(false);
        }, ERROR_DISPLAY_MS + ERROR_TRANSITION_MS);
        return () => {
            window.clearTimeout(hide);
            window.clearTimeout(clear);
        };
    }, [error]);

    return { error, setError, errorClosing, setErrorClosing, errorLocked: Boolean(error) };
}

export function ModalError({
    message,
    closing = false,
    id,
}: {
    message: string | null;
    closing?: boolean;
    id?: string;
}) {
    return (
        <div className={[styles.errorReveal, message && !closing ? styles.errorRevealOpen : ''].filter(Boolean).join(' ')}>
            <div className={styles.errorRevealInner}>
                {message && <p id={id} className={styles.errorText} role="alert">{message}</p>}
            </div>
        </div>
    );
}

/** Right-aligned action row; render cancellation before the primary action. */
export function ModalActions({ children, className }: { children: ReactNode; className?: string }) {
    return <div className={[styles.actions, className].filter(Boolean).join(' ')}>{children}</div>;
}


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
            autoFocus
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
    // A click can be dispatched on the backdrop even if the user began selecting
    // text inside an input and released the pointer outside of the dialog.
    // Requiring a complete backdrop press prevents accidental dismissal.
    const press = useRef<{ pointerId: number; startOutside: boolean; endOutside: boolean } | null>(null);
    const onClick = (event: MouseEvent<HTMLDialogElement>) => {
        const completedPress = press.current;
        press.current = null;
        if (
            !dismissDisabled &&
            (!canDismiss || canDismiss()) &&
            shouldDismissBackdropPress(
                completedPress?.startOutside === true,
                completedPress?.endOutside === true,
                isModalBackdropClick(event.target, event.currentTarget, event.clientX, event.clientY),
            )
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
            onPointerDown={(event) => {
                press.current =
                    event.isPrimary && event.button === 0
                        ? {
                              pointerId: event.pointerId,
                              startOutside: isModalBackdropClick(
                                  event.target,
                                  event.currentTarget,
                                  event.clientX,
                                  event.clientY,
                              ),
                              endOutside: false,
                          }
                        : null;
            }}
            onPointerUp={(event) => {
                if (press.current?.pointerId === event.pointerId) {
                    press.current.endOutside = isModalBackdropClick(
                        event.target,
                        event.currentTarget,
                        event.clientX,
                        event.clientY,
                    );
                }
            }}
            onPointerCancel={() => {
                press.current = null;
            }}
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
