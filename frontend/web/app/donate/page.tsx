import type { Metadata } from 'next';

import { aboutContent } from '../../content/about.content';
import { donatePageContent as content } from '../../content/donate.content';
import { getSiteOrigin } from '../../seo/siteOrigin';
import { getDonationUrl } from '../../utils/donationUrl';
import { SiteFooter, SiteHeader } from '../_components/SiteChrome';
import siteStyles from '../page.module.css';
import styles from './donate.module.css';

export function generateMetadata(): Metadata {
    const active = Boolean(getDonationUrl());
    const origin = getSiteOrigin();

    return {
        title: content.seo.title,
        description: content.seo.description,
        robots: { index: active && Boolean(origin), follow: true },
        ...(origin
            ? {
                  alternates: { canonical: '/donate' },
                  openGraph: {
                      title: content.seo.title,
                      description: content.seo.description,
                      url: '/donate',
                  },
              }
            : {}),
    };
}

export default function DonatePage() {
    const paymentUrl = getDonationUrl();
    const action = paymentUrl
        ? {
              href: paymentUrl,
              label: content.action.donateLabel,
              help: content.action.donateHelp,
              ariaLabel: content.action.donateLabel + ' (opens in a new tab)',
          }
        : {
              href: aboutContent.contact.action.href,
              label: content.action.contactLabel,
              help: content.action.contactHelp,
              ariaLabel: content.action.contactAriaLabel,
          };

    return (
        <div className={siteStyles.site}>
            <SiteHeader />
            <main className={styles.main}>
                <section className={styles.message} aria-labelledby={content.titleId}>
                    <div className={styles.kicker}>
                        <span className={styles.statusDot} aria-hidden="true" />
                        {content.eyebrow}
                    </div>
                    <h1 id={content.titleId} className={styles.title}>
                        {content.title.first}
                        <span>{content.title.second}</span>
                    </h1>
                    <div className={styles.story}>
                        {content.paragraphs.map((paragraph, paragraphIndex) => (
                            <p key={paragraphIndex}>
                                {paragraph.map((part, partIndex) =>
                                    part.kind === 'strong' ? (
                                        <strong key={partIndex}>{part.value}</strong>
                                    ) : part.kind === 'em' ? (
                                        <em key={partIndex}>{part.value}</em>
                                    ) : (
                                        <span key={partIndex}>{part.value}</span>
                                    ),
                                )}
                            </p>
                        ))}
                    </div>
                    <div className={styles.actions}>
                        <a
                            className={styles.primary}
                            href={action.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={action.ariaLabel}
                        >
                            {action.label}
                            <span aria-hidden="true">↗</span>
                        </a>
                        <p className={styles.disclosure}>{action.help}</p>
                        <a className={styles.back} href={content.back.href}>
                            ← {content.back.label}
                        </a>
                    </div>
                </section>
            </main>
            <SiteFooter />
        </div>
    );
}
