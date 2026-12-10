import type { ReactNode } from 'react';
import styles from './Note.module.css';

export type NoteVariant = 'info' | 'warning' | 'error';

type NoteProps = {
    title: string;
    text: ReactNode;
    children?: ReactNode;
    variant?: NoteVariant;
    className?: string;
};

/** Reusable static callout. Children support extra paragraphs, links, or a bulleted list. */
export function Note({ title, text, children, variant = 'info', className }: NoteProps) {
    return (
        <aside
            role={variant === 'error' ? 'alert' : 'note'}
            className={[styles.note, styles[variant], className].filter(Boolean).join(' ')}
            data-variant={variant}
        >
            <strong className={styles.title}>{title}</strong>
            <div className={styles.text}>{text}</div>
            {children && <div className={styles.details}>{children}</div>}
        </aside>
    );
}
