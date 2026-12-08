import type { Metadata } from 'next';

import { buildForGoodPageContent as content } from '../../content/buildForGood.content';
import { getSiteOrigin } from '../../seo/siteOrigin';
import { PageHeader } from '../_components/PageHeader';
import { SiteFooter, SiteHeader } from '../_components/SiteChrome';
import shared from '../page.module.css';
import styles from './page.module.css';

export const metadata: Metadata = {
    title: content.seo.title,
    description: content.seo.description,
    ...(getSiteOrigin()
        ? {
              alternates: { canonical: '/build-for-good' },
              openGraph: {
                  title: content.seo.title,
                  description: content.seo.description,
                  url: '/build-for-good',
              },
          }
        : {}),
};

export default function BuildForGoodPage() {
    return (
        <div className={shared.site}>
            <SiteHeader />
            <main id="top" className={styles.main}>
                <section className={styles.hero} aria-label="Build for Good introduction">
                    <div className={shared.container}>
                        <PageHeader
                            className={styles.heroHeader}
                            eyebrow={content.eyebrow}
                            title={
                                <>
                                    {content.title.primary} <span>{content.title.accent}</span>
                                </>
                            }
                            description={content.intro}
                        />
                        <nav className={styles.actions} aria-label="Build for Good next steps">
                            <a
                                className={styles.contactButton}
                                href={content.actions.contact.href}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                {content.actions.contact.label}
                            </a>
                            <a className={styles.questionsButton} href={content.actions.questions.href}>
                                {content.actions.questions.label}
                            </a>
                        </nav>
                    </div>
                </section>
            </main>
            <SiteFooter />
        </div>
    );
}
