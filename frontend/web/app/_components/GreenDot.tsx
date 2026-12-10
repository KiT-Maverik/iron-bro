import styles from './GreenDot.module.css';

/** Shared decorative lime status light, reusing the site's glowing green motif. */
export function GreenDot({ visible = true }: { visible?: boolean }) {
    return <span className={[styles.dot, visible ? '' : styles.placeholder].filter(Boolean).join(' ')} aria-hidden="true" />;
}
