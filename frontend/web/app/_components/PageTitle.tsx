import type { ReactNode } from 'react';
import styles from './PageHeader.module.css';

/** Shared semantic h1; the page header owns title spacing. */
export function PageTitle({ children }: { children: ReactNode }) {
    return <h1 className={styles.title}>{children}</h1>;
}
