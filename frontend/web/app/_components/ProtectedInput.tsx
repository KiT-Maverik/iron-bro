'use client';

import { useState, type ComponentPropsWithoutRef } from 'react';
import styles from './ProtectedInput.module.css';

type ProtectedInputProps = Omit<ComponentPropsWithoutRef<'input'>, 'type'> & {
    label: string;
};

/** A masked input for passwords, API keys and other confidential values.
 * The caller supplies the associated label and any domain-specific constraints.
 */
export function ProtectedInput({ label, className, autoComplete = 'off', disabled, ...inputProps }: ProtectedInputProps) {
    const [visible, setVisible] = useState(false);

    return (
        <div className={styles.root}>
            <input
                {...inputProps}
                className={[styles.input, className].filter(Boolean).join(' ')}
                type={visible ? 'text' : 'password'}
                autoComplete={autoComplete}
                autoCapitalize="none"
                spellCheck={false}
                disabled={disabled}
            />
            <button
                className={styles.visibilityToggle}
                type="button"
                aria-label={`${visible ? 'Hide' : 'Show'} ${label}`}
                aria-pressed={visible}
                disabled={disabled}
                onClick={() => setVisible((previous) => !previous)}
            >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z" />
                    <circle cx="12" cy="12" r="3" />
                    {!visible && <path d="m3 21 18-18" />}
                </svg>
            </button>
        </div>
    );
}
