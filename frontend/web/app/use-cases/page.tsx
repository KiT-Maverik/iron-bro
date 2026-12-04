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
                            {content.items.map((item) =>
                                'steps' in item ? (
                                    <article className={styles.algorithm} id={item.id} key={item.id}>
                                        <div className={styles.algorithmHeader}>
                                            <span className={styles.index}>{item.index}</span>
                                            <span className={styles.tierFree}>FREE</span>
                                            <h2>{item.title}</h2>
                                        </div>
                                        <div className={styles.algorithmSteps}>
                                            {item.steps.map((step) => (
                                                <section className={styles.algorithmStep} key={step.number}>
                                                    <span className={styles.algorithmNumber}>{step.number}</span>
                                                    <h3>{step.title}</h3>
                                                    {step.paragraphs.map((paragraph, index) => (
                                                        <p key={index}>
                                                            {paragraph.split('`withheld`').map((part, partIndex) => (
                                                                <span key={partIndex}>
                                                                    {partIndex > 0 && (
                                                                        <code className={styles.algorithmCode}>
                                                                            withheld
                                                                        </code>
                                                                    )}
                                                                    {part}
                                                                </span>
                                                            ))}
                                                        </p>
                                                    ))}
                                                </section>
                                            ))}
                                        </div>
                                        <div className={styles.algorithmOutro}>
                                            <h3>{item.outro.headline}</h3>
                                            {item.outro.paragraphs.map((paragraph, index) => (
                                                <p key={index}>{paragraph}</p>
                                            ))}
                                        </div>
                                    </article>
                                ) : (
                                    <article className={styles.card} id={item.id} key={item.id}>
                                        <div className={styles.cardHeader}>
                                            <span className={styles.index}>{item.index}</span>
                                            <div>
                                                <div className={styles.cardTitleRow}>
                                                    <h2>{item.title}</h2>
                                                    <span
                                                        className={
                                                            item.requiresPremium ? styles.tierPremium : styles.tierFree
                                                        }
                                                    >
                                                        {item.requiresPremium ? 'PREMIUM' : 'FREE'}
                                                    </span>
                                                    {'availability' in item && item.availability === 'planned' && (
                                                        <span className={styles.tierPlanned}>PLANNED</span>
                                                    )}
                                                </div>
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
                                ),
                            )}
                        </div>

                        <aside className={styles.finale} aria-label="More ways to use Iron Bro">
                            <span>{content.finale.eyebrow}</span>
                            <h2>{content.finale.title}</h2>
                            <p>{content.finale.description}</p>
                        </aside>
                        <div className={styles.action}>
                            <a href={content.action.href}>
                                {content.action.label} <span aria-hidden="true">↗</span>
                            </a>
                        </div>
                    </div>
                </section>
            </main>
            <SiteFooter />
        </div>
    );
}
