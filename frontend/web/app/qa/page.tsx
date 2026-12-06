import type { Metadata } from 'next';
import { qaContent } from '../../content/qa.content';
import { buildQaAgentPrompt } from '../../content/qaAgentPrompt';
import { getSiteOrigin } from '../../seo/siteOrigin';
import { PageHeader } from '../_components/PageHeader';
import { SidebarCard, SidebarCardDivider, SidebarCardHeading, SidebarCardLink } from '../_components/SidebarCard';
import { SiteFooter, SiteHeader } from '../_components/SiteChrome';
import styles from '../page.module.css';
import qaStyles from './qa.module.css';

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

type PageProps = {
    searchParams: Promise<{ category?: string | string[] }>;
};

export default async function QaPage({ searchParams }: PageProps) {
    const params = await searchParams;
    const selected = qaContent.categories.find((category) => category.id === params.category);
    const items = selected ? qaContent.items.filter((item) => item.category === selected.id) : qaContent.items;

    return (
        <div className={styles.site}>
            <SiteHeader />
            <main id={qaContent.topId} className={qaStyles.main}>
                <section className={qaStyles.container} id={qaContent.id} aria-label="Questions and Answers">
                    <PageHeader
                        className={qaStyles.pageHeader}
                        breadcrumbs={[{ text: 'Iron Bro', href: '/' }, { text: 'Human Confusion Dept.' }]}
                        title={
                            <>
                                {qaContent.title.primary} <span>{qaContent.title.accent}</span>
                            </>
                        }
                        description={
                            <>
                                {qaContent.intro}
                                <span className={qaStyles.tagline}>{qaContent.tagline}</span>
                            </>
                        }
                        descriptionClassName={qaStyles.subtitle}
                        showPrompt
                        promptText={buildQaAgentPrompt()}
                        promptLabels={{
                            noteLine1: "Don't want to read?",
                            noteLine2: 'You talk with your agent',
                            previewTitle: 'Iron Bro Q&A prompt',
                            previewDescription: 'This prompt includes the full current Q&A reference for your agent.',
                            promptTextLabel: 'Iron Bro Q&A prompt text',
                        }}
                    />
                    <div className={qaStyles.layout}>
                        <aside aria-label="Question categories">
                            <SidebarCard>
                                <SidebarCardHeading>Categories</SidebarCardHeading>
                                <SidebarCardDivider />
                                <nav className={qaStyles.categoryLinks} aria-label="Question categories">
                                    <SidebarCardLink href="/qa" active={!selected}>
                                        All questions
                                    </SidebarCardLink>
                                    {qaContent.categories.map((category) => (
                                        <SidebarCardLink
                                            key={category.id}
                                            href={`/qa?category=${category.id}`}
                                            active={selected?.id === category.id}
                                        >
                                            {category.label}
                                        </SidebarCardLink>
                                    ))}
                                </nav>
                            </SidebarCard>
                        </aside>
                        <div className={qaStyles.results}>
                            {qaContent.categories
                                .filter((category) => !selected || category.id === selected.id)
                                .map((category) => (
                                    <section
                                        key={category.id}
                                        aria-labelledby={`category-${category.id}`}
                                        className={qaStyles.group}
                                    >
                                        <h2 id={`category-${category.id}`}>{category.label}</h2>
                                        {items
                                            .filter((item) => item.category === category.id)
                                            .map((item) => (
                                                <details className={qaStyles.item} id={item.id} key={item.id}>
                                                    <summary>
                                                        <span>{item.question}</span>
                                                        <span className={qaStyles.indicator} aria-hidden="true" />
                                                    </summary>
                                                    <div className={qaStyles.answer}>
                                                        <p>{item.answer}</p>
                                                        {'link' in item && (
                                                            <a className={qaStyles.answerLink} href={item.link.href}>
                                                                {item.link.label}
                                                            </a>
                                                        )}
                                                    </div>
                                                </details>
                                            ))}
                                    </section>
                                ))}
                        </div>
                    </div>
                </section>
            </main>
            <SiteFooter />
        </div>
    );
}
