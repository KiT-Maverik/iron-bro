'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import styles from './Toast.module.css';

type ToastProps = {
    message: string;
    variant?: 'success' | 'warning' | 'error';
    title?: string;
    action?: { label: string; href: string };
};

/** Reusable, accessible, self-dismissing status toast. */
export function Toast({ message, variant = 'success', title, action }: ToastProps) {
    const [visible, setVisible] = useState(true);
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);

    useEffect(() => {
        if (hovered || focused) return;
        const timeout = window.setTimeout(() => setVisible(false), action ? 10000 : 5000);
        return () => window.clearTimeout(timeout);
    }, [message, action, hovered, focused]);

    if (!visible) return null;
    return (
        <div
            className={[styles.toast, styles[variant]].join(' ')}
            data-variant={variant}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onFocusCapture={() => setFocused(true)}
            onBlurCapture={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
            }}
        >
            <div
                className={styles.content}
                role={variant === 'error' ? 'alert' : 'status'}
                aria-live={variant === 'error' ? 'assertive' : 'polite'}
            >
                {title && <strong className={styles.title}>{title}</strong>}
                <span>{message}</span>
            </div>
            {action && (
                <Link className={styles.action} href={action.href} onClick={() => setVisible(false)}>
                    {action.label}
                </Link>
            )}
            <button type="button" onClick={() => setVisible(false)} aria-label="Dismiss notification">
                ×
            </button>
        </div>
    );
}
