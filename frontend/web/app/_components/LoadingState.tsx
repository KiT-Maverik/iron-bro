import { Loader } from './Loader';
import styles from './LoadingState.module.css';

export type LoadingStateProps = {
    title: string;
};

/** Shared loading card: one consistent footprint, title and the site's existing SVG indicator. */
export function LoadingState({ title }: LoadingStateProps) {
    return (
        <div className={styles.root} role="status" aria-live="polite" aria-atomic="true">
            <Loader size={44} className={styles.icon} aria-hidden="true" />
            <strong className={styles.title}>{title}</strong>
        </div>
    );
}
