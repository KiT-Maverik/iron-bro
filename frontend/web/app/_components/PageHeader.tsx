import type { ReactNode } from 'react';
import { Breadcrumbs, type BreadcrumbItem } from './Breadcrumbs';
import { PagePromptControls, type PagePromptLabels } from './PagePromptControls';
import { PageTitle } from './PageTitle';
import { PageSubtitle } from './PageSubtitle';
import styles from './PageHeader.module.css';

export { PageTitle } from './PageTitle';
export { PageSubtitle } from './PageSubtitle';

type BasePageHeaderProps = {
    title: ReactNode;
    description?: ReactNode;
    breadcrumbs?: readonly BreadcrumbItem[];
    eyebrow?: ReactNode;
    lead?: ReactNode;
    className?: string;
    descriptionClassName?: string;
    leadClassName?: string;
};

type PageHeaderProps = BasePageHeaderProps &
    (
        | { showPrompt?: false; promptText?: never; promptLabels?: never }
        | { showPrompt: true; promptText: string; promptLabels?: Partial<PagePromptLabels> }
    );

/** Shared page header with an optional, reusable agent prompt CTA and preview. */
export function PageHeader({
    title,
    description,
    breadcrumbs,
    eyebrow,
    lead,
    className,
    descriptionClassName,
    leadClassName,
    showPrompt = false,
    promptText,
    promptLabels,
}: PageHeaderProps) {
    const headingContent = (
        <>
            <PageTitle>{title}</PageTitle>
            {lead && <p className={leadClassName}>{lead}</p>}
            {description && <PageSubtitle className={descriptionClassName}>{description}</PageSubtitle>}
        </>
    );

    return (
        <header className={[styles.root, className].filter(Boolean).join(' ')}>
            {breadcrumbs?.length ? (
                <Breadcrumbs items={breadcrumbs} />
            ) : eyebrow ? (
                <span className={styles.eyebrow}>{eyebrow}</span>
            ) : null}
            {showPrompt && promptText ? (
                <div className={styles.withPrompt}>
                    <div className={styles.headingCopy}>{headingContent}</div>
                    <PagePromptControls promptText={promptText} labels={promptLabels} />
                </div>
            ) : (
                headingContent
            )}
        </header>
    );
}
