import type { ReactNode } from 'react';
import Link from 'next/link';
import styles from './SidebarCard.module.css';
import { GreenDot } from './GreenDot';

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
    notification = false,
}: {
    href: string;
    children: ReactNode;
    active?: boolean;
    /** Optional decorative new-content marker; links stay accessible without it. */
    notification?: boolean;
}) {
    return (
        <Link
            href={href}
            className={[styles.navLink, notification && styles.navLinkWithNotification].filter(Boolean).join(' ')}
            aria-current={active ? 'page' : undefined}
        >
            {children}
            {notification && (
                <span className={styles.navNotification}>
                    <span className={styles.srOnly}>New updates</span>
                    <GreenDot />
                </span>
            )}
        </Link>
    );
}

/** One consistent, toggleable sidebar filter item for URL navigation and client-side controls. */
type SidebarCardFilterOptionProps =
    | { children: ReactNode; active: boolean; href: string; onClick?: never }
    | { children: ReactNode; active: boolean; onClick: () => void; href?: never };

export function SidebarCardFilterOption(props: SidebarCardFilterOptionProps) {
    const { children, active } = props;
    // Keep the icon mounted to avoid a second entrance animation during route transitions.
    const content = (
        <>
            <span className={styles.filterOptionLabel}>{children}</span>
            <span className={styles.deselectIcon} aria-hidden="true">
                <svg viewBox="0 0 24 24" focusable="false">
                    <path
                        d="M18 6 6 18M6 6l12 12"
                        fill="none"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeWidth="2"
                    />
                </svg>
            </span>
        </>
    );

    if (props.href !== undefined) {
        return (
            <Link href={props.href} className={styles.filterOption} aria-current={active ? 'true' : undefined}>
                {content}
            </Link>
        );
    }

    return (
        <button type="button" className={styles.filterOption} aria-pressed={active} onClick={props.onClick}>
            {content}
        </button>
    );
}
