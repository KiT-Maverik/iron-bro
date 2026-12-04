import Link from 'next/link';
import styles from './Breadcrumbs.module.css';

export type BreadcrumbItem = {
    text: string;
    href?: string;
};

type BreadcrumbsProps = {
    items: readonly BreadcrumbItem[];
    label?: string;
};

/** Links are optional so the active item stays text rather than a self-link. */
export function Breadcrumbs({ items, label = 'Breadcrumb' }: BreadcrumbsProps) {
    return (
        <nav aria-label={label}>
            <ol className={styles.list}>
                {items.map((item, index) => (
                    <li className={styles.item} key={`${item.href ?? ''}:${item.text}`}>
                        {index > 0 && (
                            <span className={styles.separator} aria-hidden="true">
                                /
                            </span>
                        )}
                        {item.href ? (
                            <Link className={styles.link} href={item.href}>
                                {item.text}
                            </Link>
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
    );
}
