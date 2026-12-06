import type { Metadata } from 'next';

import { useCasesContent } from '../../content/useCases.content';
import { buildUseCasesAgentPrompt } from '../../content/useCasesAgentPrompt';
import { getSiteOrigin } from '../../seo/siteOrigin';
import { PageHeader } from '../_components/PageHeader';
import { SiteFooter, SiteHeader } from '../_components/SiteChrome';
import shared from '../page.module.css';
import { UseCasesCatalog } from './UseCasesCatalog';
import styles from './page.module.css';

export const metadata: Metadata = {
    title: useCasesContent.seo.title,
    description: useCasesContent.seo.description,
    ...(getSiteOrigin()
        ? {
              alternates: { canonical: '/use-cases' },
              openGraph: {
                  title: useCasesContent.seo.title,
                  description: useCasesContent.seo.description,
                  url: '/use-cases',
              },
          }
        : {}),
};

export default function UseCasesPage() {
    const content = useCasesContent;

    return (
        <div className={shared.site}>
            <SiteHeader />
            <main id={content.topId}>
                <section className={styles.hero} aria-label="Iron Bro Use Cases introduction">
                    <div className={shared.container}>
                        <PageHeader
                            className={styles.heroHeader}
                            breadcrumbs={[{ text: 'Iron Bro', href: '/' }, { text: 'Use Cases' }]}
                            title={
                                <>
                                    {content.title.primary} <span>{content.title.accent}</span>
                                </>
                            }
                            description={content.intro.map((paragraph) => (
                                <span key={paragraph} className={styles.heroDescriptionLine}>
                                    {paragraph}
                                </span>
                            ))}
                            descriptionClassName={styles.heroDescription}
                            showPrompt
                            promptText={buildUseCasesAgentPrompt()}
                            promptLabels={{
                                previewTitle: 'Everything your agent will see',
                                previewDescription:
                                    'The complete Iron Bro introduction and all current Use Cases, ready to copy.',
                                noteLine1: "Don't want to read?",
                                noteLine2: 'Talk with your agent.',
                            }}
                        />
                    </div>
                </section>
                <UseCasesCatalog />
            </main>
            <SiteFooter />
        </div>
    );
}
