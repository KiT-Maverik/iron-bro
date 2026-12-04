import type { ReactNode } from 'react';
import Link from 'next/link';
import styles from './SidebarCard.module.css';

/** Shared sidebar panel for navigational lists and filter controls. */
export function SidebarCard({ children, className }: { children: ReactNode; className?: string }) {
    return <div className={[styles.card, className].filter(Boolean).join(' ')}>{children}</div>;
}

/** Centered heading used for sections inside a SidebarCard. */
export function SidebarCardHeading({ children }: { children: ReactNode }) {
    return <h2 className={styles.heading}>{children}</h2>;
}

/** Decorative separator between a sidebar heading and its content. */
export function SidebarCardDivider() {
    return <hr className={styles.divider} aria-hidden="true" />;
}

/** Active-state link for sidebar navigation; the parent owns the nav landmark. */
export function SidebarCardLink({
    href,
    children,
    active = false,
}: {
    href: string;
    children: ReactNode;
    active?: boolean;
}) {
    return (
        <Link href={href} className={styles.navLink} aria-current={active ? 'page' : undefined}>
            {children}
        </Link>
    );
}
