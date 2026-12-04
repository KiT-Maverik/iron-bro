import type { ReactNode } from 'react';
import { Breadcrumbs, type BreadcrumbItem } from './Breadcrumbs';
import { PageTitle } from './PageTitle';
import { PageSubtitle } from './PageSubtitle';
import styles from './PageHeader.module.css';

export { PageTitle } from './PageTitle';
export { PageSubtitle } from './PageSubtitle';

type PageHeaderProps = {
    title: ReactNode;
    description?: ReactNode;
    breadcrumbs?: readonly BreadcrumbItem[];
    eyebrow?: ReactNode;
    lead?: ReactNode;
    className?: string;
    descriptionClassName?: string;
    leadClassName?: string;
};

/** Shared page header: breadcrumbs/eyebrow, title, subtitle and vertical spacing. */
export function PageHeader({
    title,
    description,
    breadcrumbs,
    eyebrow,
    lead,
    className,
    descriptionClassName,
    leadClassName,
}: PageHeaderProps) {
    return (
        <header className={[styles.root, className].filter(Boolean).join(' ')}>
            {breadcrumbs?.length ? (
                <Breadcrumbs items={breadcrumbs} />
            ) : eyebrow ? (
                <span className={styles.eyebrow}>{eyebrow}</span>
            ) : null}
            <PageTitle>{title}</PageTitle>
            {lead && <p className={leadClassName}>{lead}</p>}
            {description && <PageSubtitle className={descriptionClassName}>{description}</PageSubtitle>}
        </header>
    );
}
