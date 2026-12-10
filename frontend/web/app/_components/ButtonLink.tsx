import Link from 'next/link';
import type { ComponentPropsWithoutRef } from 'react';
import styles from './Button.module.css';

export type ButtonLinkProps = Omit<ComponentPropsWithoutRef<'a'>, 'href'> & {
    href: string;
    /** Render a native anchor (useful for file downloads or API links). */
    native?: boolean;
    variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
};

/** Button-styled navigation that preserves link semantics and keyboard behavior. */
export function ButtonLink({
    href,
    native = false,
    variant = 'primary',
    size = 'md',
    className,
    children,
    ...props
}: ButtonLinkProps) {
    const classes = [styles.button, styles[variant], styles[size], className].filter(Boolean).join(' ');

    if (native || /^(https?:|mailto:|tel:)/i.test(href)) {
        return (
            <a {...props} href={href} className={classes}>
                {children}
            </a>
        );
    }

    return (
        <Link {...props} href={href} className={classes}>
            {children}
        </Link>
    );
}
