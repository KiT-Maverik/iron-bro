'use client';

import { useEffect, useState } from 'react';
import styles from './Toast.module.css';

/** Reusable, accessible, self-dismissing status toast. */
export function Toast({ message, variant = 'success' }: { message: string; variant?: 'success' | 'warning' | 'error' }) {
    const [visible, setVisible] = useState(true);

    useEffect(() => {
        const timeout = window.setTimeout(() => setVisible(false), 5000);
        return () => window.clearTimeout(timeout);
    }, [message]);

    if (!visible) return null;
    return (
        <div role={variant === "error" ? "alert" : "status"} aria-live={variant === "error" ? "assertive" : "polite"} className={[styles.toast, styles[variant]].join(' ')} data-variant={variant}>
            <span>{message}</span>
            <button type="button" onClick={() => setVisible(false)} aria-label="Dismiss notification">
                ×
            </button>
        </div>
    );
}
