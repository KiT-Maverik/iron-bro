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
                            breadcrumbs={[{ text: 'Iron Bro', href: '/' }, { text: 'Build for Good' }]}
                            title={
                                <>
                                    {content.title.primary} <span>{content.title.accent}</span>
                                </>
                            }
                            description={content.intro}
                        />
                        <div className={styles.promise}>
                            <span className={styles.promiseBadge}>{content.promise.badge}</span>
                            <span>{content.promise.note}</span>
                        </div>
                    </div>
                </section>

                <section className={styles.missionSection} aria-labelledby="build-for-good-mission-heading">
                    <div className={[shared.container, styles.missionLayout].join(' ')}>
                        <div>
                            <p className={styles.eyebrow}>{content.mission.eyebrow}</p>
                            <h2 id="build-for-good-mission-heading">{content.mission.title}</h2>
                        </div>
                        <div className={styles.prose}>
                            {content.mission.paragraphs.map((paragraph) => (
                                <p key={paragraph}>{paragraph}</p>
                            ))}
                        </div>
                    </div>
                </section>

                <section className={styles.prioritySection} aria-labelledby="build-for-good-priority-heading">
                    <div className={shared.container}>
                        <p className={styles.eyebrow}>{content.priority.eyebrow}</p>
                        <h2 id="build-for-good-priority-heading">{content.priority.title}</h2>
                        <p className={styles.sectionLead}>{content.priority.description}</p>
                        <ul className={styles.priorityGrid}>
                            {content.priority.examples.map((example, index) => (
                                <li key={example.label} className={styles.priorityCard}>
                                    <span className={styles.cardIndex}>0{index + 1} / OPEN TO</span>
                                    <h3>{example.label}</h3>
                                    <p>{example.detail}</p>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>

                <section className={styles.processSection} aria-labelledby="build-for-good-process-heading">
                    <div className={shared.container}>
                        <p className={styles.eyebrow}>{content.process.eyebrow}</p>
                        <h2 id="build-for-good-process-heading">{content.process.title}</h2>
                        <ol className={styles.stepGrid}>
                            {content.process.steps.map((step) => (
                                <li key={step.number} className={styles.step}>
                                    <span className={styles.stepNumber}>{step.number}</span>
                                    <div>
                                        <h3>{step.title}</h3>
                                        <p>{step.description}</p>
                                    </div>
                                </li>
                            ))}
                        </ol>
                    </div>
                </section>

                <section className={styles.boundariesSection} aria-labelledby="build-for-good-boundaries-heading">
                    <div className={shared.container}>
                        <p className={styles.eyebrow}>{content.boundaries.eyebrow}</p>
                        <h2 id="build-for-good-boundaries-heading">{content.boundaries.title}</h2>
                        <p className={styles.sectionLead}>{content.boundaries.intro}</p>
                        <ul className={styles.boundaryGrid}>
                            {content.boundaries.items.map((item) => (
                                <li key={item.title}>
                                    <h3>{item.title}</h3>
                                    <p>{item.description}</p>
                                </li>
                            ))}
                        </ul>
                        <aside className={styles.consent} aria-label="Privacy and benchmark participation">
                            <h3>{content.consent.title}</h3>
                            <p>{content.consent.description}</p>
                        </aside>
                    </div>
                </section>

                <section className={styles.contactSection} aria-labelledby="build-for-good-contact-heading">
                    <div className={[shared.container, styles.contactInner].join(' ')}>
                        <p className={styles.eyebrow}>{content.contact.eyebrow}</p>
                        <h2 id="build-for-good-contact-heading">{content.contact.title}</h2>
                        <p>{content.contact.description}</p>
                        <a
                            className={styles.contactButton}
                            href={content.contact.href}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            {content.contact.label}
                            <span aria-hidden="true">↗</span>
                        </a>
                    </div>
                </section>
            </main>
            <SiteFooter />
        </div>
    );
}
