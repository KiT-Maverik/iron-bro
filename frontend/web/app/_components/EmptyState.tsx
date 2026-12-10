import type { ReactNode } from 'react';
import styles from './EmptyState.module.css';

type EmptyStateProps = {
    message: string;
    description?: ReactNode;
};

/** Shared centered empty result card for directory, catalog and discussion views. */
export function EmptyState({ message, description }: EmptyStateProps) {
    return (
        <div className={styles.root} role="status">
            {description ? (
                <div className={styles.copy}>
                    <strong className={styles.title}>{message}</strong>
                    <p className={styles.description}>{description}</p>
                </div>
            ) : (
                message
            )}
        </div>
    );
}
