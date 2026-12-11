'use client';

import { useId } from 'react';
import { Button } from './Button';
import styles from './ErrorState.module.css';

export type ErrorStateProps = {
    title: string;
    /** Render each message as its own paragraph, preserving its order. */
    messages: readonly string[];
    actionLabel: string;
    onAction: () => void | Promise<unknown>;
};

/** Reusable error card with an explicit recovery action. */
export function ErrorState({ title, messages, actionLabel, onAction }: ErrorStateProps) {
    const titleId = useId();

    return (
        <section className={styles.root} role="alert" aria-labelledby={titleId}>
            <h2 id={titleId} className={styles.title}>{title}</h2>
            {messages.length > 0 && (
                <div className={styles.messages}>
                    {messages.map((message, index) => (
                        <p className={styles.message} key={index}>{message}</p>
                    ))}
                </div>
            )}
            <Button type="button" onClick={onAction}>
                {actionLabel}
            </Button>
        </section>
    );
}
