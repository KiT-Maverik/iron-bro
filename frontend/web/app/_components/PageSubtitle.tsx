import type { ReactNode } from 'react';
import styles from './PageHeader.module.css';

type PageSubtitleProps = {
    children: ReactNode;
    className?: string;
};

/** A consistent subtitle slot; per-page typography can be added via className. */
export function PageSubtitle({ children, className }: PageSubtitleProps) {
    return <p className={[styles.subtitle, className].filter(Boolean).join(' ')}>{children}</p>;
}
