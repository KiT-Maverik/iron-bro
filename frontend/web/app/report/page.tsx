import type { Metadata } from 'next';
import { reportContent as content } from '../../content/report.content';
import { buildReportAgentPrompt } from '../../content/reportAgentPrompt';
import { getSiteOrigin } from '../../seo/siteOrigin';
import { PageHeader } from '../_components/PageHeader';
import { SiteFooter, SiteHeader } from '../_components/SiteChrome';
import siteStyles from '../page.module.css';
import styles from './report.module.css';

export const metadata: Metadata = {
    title: content.seo.title,
    description: content.seo.description,
    ...(getSiteOrigin()
        ? {
              alternates: { canonical: '/report' },
              openGraph: { title: content.seo.title, description: content.seo.description, url: '/report' },
          }
        : {}),
};

type PageProps = {
    searchParams: Promise<{ signal?: string | string[] }>;
};

export default async function ReportPage({ searchParams }: PageProps) {
    const params = await searchParams;
    const signal =
        typeof params.signal === 'string' &&
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(params.signal) &&
        params.signal.length <= 160
            ? params.signal
            : undefined;
    return (
        <div className={siteStyles.site}>
            <SiteHeader />
            <main id="report-top" className={styles.main}>
                <section className={styles.container} aria-labelledby="report-title">
                    <PageHeader
                        className={styles.header}
                        breadcrumbs={[{ text: 'Iron Bro', href: '/' }, { text: content.eyebrow }]}
                        title={
                            <span id="report-title">
                                {content.title.primary} <span>{content.title.accent}</span>
                            </span>
                        }
                        description={
                            <>
                                {content.intro}
                                <span className={styles.thanks}>{content.thanks}</span>
                            </>
                        }
                        lead={content.pitch}
                        leadClassName={styles.lead}
                        descriptionClassName={styles.subtitle}
                        showPrompt
                        promptText={buildReportAgentPrompt(signal)}
                        promptLabels={{
                            noteLine1: 'Meat fingers on strike?',
                            noteLine2: 'Just talk to your agent.',
                            previewTitle: 'Report a finding — agent prompt',
                            previewDescription: 'Read the entire prompt before passing it to your agent.',
                            promptTextLabel: 'Report a finding agent prompt',
                        }}
                    />
                    <p className={styles.note}>{content.note}</p>
                    <div className={styles.steps} aria-label="How to contribute">
                        {content.steps.map((step) => (
                            <div className={styles.step} key={step.number}>
                                <span>{step.number}</span>
                                <strong>{step.label}</strong>
                            </div>
                        ))}
                    </div>
                    <h2 className={styles.sectionTitle}>What can you report?</h2>
                    <div className={styles.cards}>
                        {content.categories.map((category) => (
                            <article className={styles.card} key={category.title}>
                                <h3>{category.title}</h3>
                                <p>{category.description}</p>
                            </article>
                        ))}
                    </div>
                </section>
            </main>
            <SiteFooter />
        </div>
    );
}
