import type { Metadata } from 'next';

import { useCasesContent } from '../../content/useCases.content';
import { getSiteOrigin } from '../../seo/siteOrigin';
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
                <section className={styles.hero} aria-labelledby={content.titleId}>
                    <div className={shared.container}>
                        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
                            <a href="/">Home</a>
                            <span aria-hidden="true">/</span>
                            <span aria-current="page">{content.eyebrow}</span>
                        </nav>
                        <h1 id={content.titleId}>
                            {content.title.primary} <span>{content.title.accent}</span>
                        </h1>
                        <p>{content.intro}</p>
                    </div>
                </section>
                <UseCasesCatalog />
            </main>
            <SiteFooter />
        </div>
    );
}
