import type { Metadata } from 'next';

import { qaContent } from '../../content/qa.content';
import { getSiteOrigin } from '../../seo/siteOrigin';
import { SiteFooter, SiteHeader } from '../_components/SiteChrome';
import styles from '../page.module.css';

export const metadata: Metadata = {
    title: qaContent.seo.title,
    description: qaContent.seo.description,
    ...(getSiteOrigin()
        ? {
              alternates: { canonical: '/qa' },
              openGraph: { title: qaContent.seo.title, description: qaContent.seo.description, url: '/qa' },
          }
        : {}),
};

export default function QaPage() {
    return (
        <div className={styles.site}>
            <SiteHeader />

            <main id={qaContent.topId}>
                <section className={styles.section} id={qaContent.id} aria-labelledby={qaContent.titleId}>
                    <div className={[styles.container, styles.faqLayout].join(' ')}>
                        <div>
                            <div className={styles.kicker}>{qaContent.eyebrow}</div>
                            <h1 id={qaContent.titleId} className={styles.faqHeading}>
                                {qaContent.title.primary}
                                <br />
                                <span>{qaContent.title.accent}</span>
                            </h1>
                            <p className={styles.intro}>{qaContent.intro}</p>
                        </div>
                        <div className={styles.faqList}>
                            {qaContent.items.map((item) => (
                                <details className={styles.faqItem} id={item.id} key={item.id}>
                                    <summary>
                                        <span className={styles.faqIndex}>{item.index}</span>
                                        {item.question}
                                        <span className={styles.plus} aria-hidden="true">
                                            +
                                        </span>
                                    </summary>
                                    <p>{item.answer}</p>
                                </details>
                            ))}
                        </div>
                    </div>
                </section>
            </main>

            <SiteFooter />
        </div>
    );
}
