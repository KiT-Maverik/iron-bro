import type { Metadata } from 'next';
import Link from 'next/link';

import { qaContent } from '../../content/qa.content';
import { getSiteOrigin } from '../../seo/siteOrigin';
import { SiteFooter, SiteHeader } from '../_components/SiteChrome';
import { CopyQaPromptButton } from './CopyQaPromptButton';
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
                <section className={qaStyles.container} id={qaContent.id} aria-labelledby={qaContent.titleId}>
                    <header className={qaStyles.header}>
                        <nav className={qaStyles.breadcrumbs} aria-label="Breadcrumb">
                            <Link href="/">Iron Bro</Link>
                            <span aria-hidden="true">/</span>
                            <span aria-current="page">Questions and Answers</span>
                        </nav>
                        <div className={qaStyles.headerRow}>
                            <div className={qaStyles.headerText}>
                                <h1 id={qaContent.titleId} className={[styles.faqHeading, qaStyles.heading].join(' ')}>
                                    {qaContent.title.primary}{' '}<span>{qaContent.title.accent}</span>
                                </h1>
                                <p className={[styles.intro, qaStyles.intro].join(' ')}>
                                    {qaContent.intro}
                                    <span className={qaStyles.tagline}>{qaContent.tagline}</span>
                                </p>
                            </div>
                            <CopyQaPromptButton />
                        </div>
                    </header>
                    <div className={qaStyles.layout}>
                        <aside className={qaStyles.sidebar}>
                            <h2>Categories</h2>
                            <nav aria-label="Question categories">
                                <Link href="/qa" aria-current={!selected ? 'page' : undefined}>All questions</Link>
                                {qaContent.categories.map((category) => (
                                    <Link key={category.id} href={`/qa?category=${category.id}`} aria-current={selected?.id === category.id ? 'page' : undefined}>
                                        {category.label}
                                    </Link>
                                ))}
                            </nav>
                        </aside>
                        <div className={qaStyles.results}>
                            {qaContent.categories.filter((category) => !selected || category.id === selected.id).map((category) => (
                                <section key={category.id} aria-labelledby={`category-${category.id}`} className={qaStyles.group}>
                                    <h2 id={`category-${category.id}`}>{category.label}</h2>
                                    {items.filter((item) => item.category === category.id).map((item) => (
                                        <details className={qaStyles.item} id={item.id} key={item.id}>
                                            <summary>
                                                <span>{item.question}</span>
                                                <span className={qaStyles.indicator} aria-hidden="true" />
                                            </summary>
                                            <div className={qaStyles.answer}><p>{item.answer}</p></div>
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
