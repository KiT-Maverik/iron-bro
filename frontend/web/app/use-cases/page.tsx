import type { Metadata } from 'next';

import { useCasesContent } from '../../content/useCases.content';
import { getSiteOrigin } from '../../seo/siteOrigin';
import { SiteFooter, SiteHeader } from '../_components/SiteChrome';
import shared from '../page.module.css';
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
                        <div className={shared.kicker}>{content.eyebrow}</div>
                        <h1 id={content.titleId}>
                            {content.title.primary}
                            <br />
                            <span>{content.title.accent}</span>
                        </h1>
                        <p>{content.intro}</p>
                    </div>
                </section>

                <section className={styles.collection} aria-label="Ways to use Iron Bro">
                    <div className={shared.container}>
                        <div className={styles.cards}>
                            {content.items.map((item) => (
                                <article className={styles.card} id={item.id} key={item.id}>
                                    <div className={styles.cardHeader}>
                                        <span className={styles.index}>{item.index}</span>
                                        <div>
                                            <h2>{item.title}</h2>
                                            <p className={styles.hook}>{item.hook}</p>
                                        </div>
                                    </div>
                                    <div className={styles.details}>
                                        <div>
                                            <h3>The problem</h3>
                                            <p>{item.challenge}</p>
                                        </div>
                                        <div>
                                            <h3>The Iron Bro move</h3>
                                            <p>{item.approach}</p>
                                        </div>
                                    </div>
                                    <p className={styles.payoff}>{item.value}</p>
                                </article>
                            ))}
                        </div>

                        <aside className={styles.finale} aria-label="More ways to use Iron Bro">
                            <span>{content.finale.eyebrow}</span>
                            <h2>{content.finale.title}</h2>
                            <p>{content.finale.description}</p>
                        </aside>
                        <div className={styles.action}>
                            <a href={content.action.href}>{content.action.label} <span aria-hidden="true">↗</span></a>
                        </div>
                    </div>
                </section>
            </main>
            <SiteFooter />
        </div>
    );
}
