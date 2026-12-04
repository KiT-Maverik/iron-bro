import type { ReactNode } from 'react';
import { Breadcrumbs, type BreadcrumbItem } from './Breadcrumbs';
import styles from './PageHeader.module.css';

export function PageTitle({ children }: { children: ReactNode }) {
    return <h1>{children}</h1>;
}

export function PageSubtitle({ children, className }: { children: ReactNode; className?: string }) {
    return <p className={className}>{children}</p>;
}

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

/** Shared composition for catalog and information-page heroes, with page-specific layout styles. */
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
        <header className={className}>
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
