import type { ReactNode } from 'react';
import styles from './PageControls.module.css';

type PageControlsProps = {
    left?: ReactNode;
    right?: ReactNode;
};

/** Shared page action row with independent left/right slots and content spacing. */
export function PageControls({ left, right }: PageControlsProps) {
    if (!left && !right) return null;

    return (
        <div className={styles.root}>
            {left && <div className={styles.left}>{left}</div>}
            {right && <div className={styles.right}>{right}</div>}
        </div>
    );
}
