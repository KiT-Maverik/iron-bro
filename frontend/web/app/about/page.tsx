import type { Metadata } from 'next';

import { aboutContent as content } from '../../content/about.content';
import { getSiteOrigin } from '../../seo/siteOrigin';
import { SiteFooter, SiteHeader } from '../_components/SiteChrome';
import { Breadcrumbs } from '../_components/Breadcrumbs';
import styles from '../page.module.css';
import aboutStyles from './about.module.css';

export const metadata: Metadata = {
    title: content.seo.title,
    description: content.seo.description,
    ...(getSiteOrigin()
        ? {
              alternates: { canonical: '/about' },
              openGraph: { title: content.seo.title, description: content.seo.description, url: '/about' },
          }
        : {}),
};

export default function AboutPage() {
    return (
        <div className={styles.site}>
            <SiteHeader />

            <main id={content.topId} className={aboutStyles.aboutMain}>
                <section
                    className={[styles.section, aboutStyles.introduction].join(' ')}
                    id={content.id}
                    aria-labelledby={content.titleId}
                >
                    <div className={styles.container}>
                        <div className={styles.kicker}>
                            <Breadcrumbs
                                items={[
                                    { text: 'Iron Bro', href: '/' },
                                    { text: 'Personnel' },
                                    { text: content.eyebrow },
                                ]}
                            />
                        </div>
                        <h1 className={aboutStyles.heading} id={content.titleId}>
                            <span>{content.title.primary}</span>
                            <span>{content.title.accent}</span>
                        </h1>
                        <div className={aboutStyles.introGrid}>
                            <div className={aboutStyles.paragraphs}>
                                {content.introduction.map((paragraph) => (
                                    <p key={paragraph}>{paragraph}</p>
                                ))}
                            </div>
                            <aside className={aboutStyles.experience} aria-label={content.experience.label}>
                                <span className={aboutStyles.experienceEyebrow}>{content.experience.eyebrow}</span>
                                <strong>{content.experience.value}</strong>
                                <span className={aboutStyles.experienceLabel}>{content.experience.label}</span>
                                <p>{content.experience.focus}</p>
                            </aside>
                        </div>
                    </div>
                </section>

                <section
                    className={[styles.section, styles.alternate].join(' ')}
                    id={content.project.id}
                    aria-labelledby={content.project.titleId}
                >
                    <div className={[styles.container, aboutStyles.storyGrid].join(' ')}>
                        <div>
                            <div className={styles.kicker}>{content.project.eyebrow}</div>
                            <h2 id={content.project.titleId}>
                                {content.project.title.primary}
                                <span>{content.project.title.accent}</span>
                            </h2>
                        </div>
                        <div className={aboutStyles.paragraphs}>
                            {content.project.paragraphs.map((paragraph) => (
                                <p key={paragraph}>{paragraph}</p>
                            ))}
                        </div>
                    </div>
                </section>

                <section
                    className={[styles.section, aboutStyles.contact].join(' ')}
                    id={content.contact.id}
                    aria-labelledby={content.contact.titleId}
                >
                    <div className={[styles.container, aboutStyles.contactInner].join(' ')}>
                        <div className={styles.kicker}>{content.contact.eyebrow}</div>
                        <h2 id={content.contact.titleId}>
                            {content.contact.title.primary}
                            <span>{content.contact.title.accent}</span>
                        </h2>
                        <p>{content.contact.description}</p>
                        <p>{content.contact.invitation}</p>
                        <a
                            className={styles.primary}
                            href={content.contact.action.href}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            {content.contact.action.label}
                        </a>
                    </div>
                </section>
            </main>

            <SiteFooter />
        </div>
    );
}
