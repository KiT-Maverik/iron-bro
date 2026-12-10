'use client';

import { useState, type ComponentPropsWithoutRef, type MouseEvent } from 'react';
import { Loader } from './Loader';
import styles from './Button.module.css';

type ButtonAction = (event: MouseEvent<HTMLButtonElement>) => void | Promise<unknown>;

export type ButtonProps = Omit<ComponentPropsWithoutRef<'button'>, 'onClick'> & {
    variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
    /** Controlled loading state, also suitable for form submissions. */
    loading?: boolean;
    /** Async click handlers automatically show loading until their promise settles. */
    onClick?: ButtonAction;
    /** Handle rejected click promises; errors are logged when no handler is provided. */
    onActionError?: (error: unknown) => void;
};

export function Button({
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled = false,
    type = 'button',
    className,
    children,
    onClick,
    onActionError,
    ...props
}: ButtonProps) {
    const [pending, setPending] = useState(false);
    const isLoading = loading || pending;

    function handleClick(event: MouseEvent<HTMLButtonElement>) {
        if (disabled || isLoading || !onClick) return;

        try {
            const result = onClick(event);
            if (result && typeof (result as Promise<unknown>).then === 'function') {
                setPending(true);
                void Promise.resolve(result).then(
                    () => setPending(false),
                    (error: unknown) => {
                        setPending(false);
                        if (onActionError) onActionError(error);
                        else console.error('button action failed', error);
                    },
                );
            }
        } catch (error) {
            if (onActionError) onActionError(error);
            else throw error;
        }
    }

    return (
        <button
            {...props}
            type={type}
            className={[styles.button, styles[variant], styles[size], className].filter(Boolean).join(' ')}
            disabled={disabled || isLoading}
            aria-busy={isLoading || undefined}
            onClick={handleClick}
        >
            <span className={[styles.content, isLoading && styles.contentHidden].filter(Boolean).join(' ')}>
                {children}
            </span>
            {isLoading && <Loader size={20} className={styles.spinner} aria-hidden="true" />}
        </button>
    );
}
