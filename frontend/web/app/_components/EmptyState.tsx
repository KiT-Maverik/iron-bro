import styles from './EmptyState.module.css';

/** Shared centered empty result card for directory and catalog views. */
export function EmptyState({ message }: { message: string }) {
    return (
        <div className={styles.root} role="status">
            {message}
        </div>
    );
}
