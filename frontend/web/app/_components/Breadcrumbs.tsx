'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Toast } from './Toast';
import styles from './Breadcrumbs.module.css';

export type BreadcrumbItem = { text: string } & (
    | { href: string; copyText?: never }
    | { href?: never; copyText?: string }
);

type BreadcrumbsProps = {
    items: readonly BreadcrumbItem[];
    label?: string;
};

type CopyNotice = { id: number; message: string; variant: 'success' | 'error' };

/** Breadcrumbs may navigate, represent the current location, or copy a value. */
export function Breadcrumbs({ items, label = 'Breadcrumb' }: BreadcrumbsProps) {
    const [notice, setNotice] = useState<CopyNotice | null>(null);

    async function copyText(value: string) {
        try {
            await navigator.clipboard.writeText(value);
            setNotice((previous) => ({ id: (previous?.id ?? 0) + 1, message: 'Copied', variant: 'success' }));
        } catch {
            setNotice((previous) => ({ id: (previous?.id ?? 0) + 1, message: 'Could not copy', variant: 'error' }));
        }
    }

    return (
        <>
            <nav aria-label={label}>
                <ol className={styles.list}>
                    {items.map((item, index) => (
                        <li className={styles.item} key={`${item.href ?? item.copyText ?? ''}:${item.text}`}>
                            {index > 0 && (
                                <span className={styles.separator} aria-hidden="true">
                                    /
                                </span>
                            )}
                            {item.href ? (
                                <Link className={styles.link} href={item.href}>
                                    {item.text}
                                </Link>
                            ) : item.copyText ? (
                                <button
                                    className={`${styles.link} ${styles.copy}`}
                                    type="button"
                                    aria-current={index === items.length - 1 ? 'page' : undefined}
                                    aria-label={`Copy ${item.text} to clipboard`}
                                    title="Copy to clipboard"
                                    onClick={() => void copyText(item.copyText!)}
                                >
                                    {item.text}
                                </button>
                            ) : (
                                <span
                                    className={styles.current}
                                    aria-current={index === items.length - 1 ? 'page' : undefined}
                                >
                                    {item.text}
                                </span>
                            )}
                        </li>
                    ))}
                </ol>
            </nav>
            {notice && <Toast key={notice.id} message={notice.message} variant={notice.variant} />}
        </>
    );
}
