import type { ReactNode } from 'react';
import styles from '../qa.module.css';

type QaSectionProps = {
    id: string;
    title: string;
    children: ReactNode;
};

/** Semantic Q&A group header and its list of disclosure items. */
export function QaSection({ id, title, children }: QaSectionProps) {
    const headingId = `category-${id}`;
    return (
        <section className={styles.group} aria-labelledby={headingId}>
            <h2 id={headingId}>{title}</h2>
            {children}
        </section>
    );
}
