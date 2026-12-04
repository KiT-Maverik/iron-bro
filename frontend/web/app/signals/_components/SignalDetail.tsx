'use client';

import Link from 'next/link';
import type { PublicSignal } from '@iron-bro/contracts/api';
import { useListBooks } from '@iron-bro/api-hooks/endpoints/visitor';
import { useGetSignal } from '@iron-bro/api-hooks/endpoints/visitor/signals';
import { categoryLabel, areaLabel } from '../_utils/categoryLabel';
import { SignalStatistics } from './SignalStatistics';
import { signalsPageContent as copy } from '../../../content/signals.content';
import styles from '../signals.module.css';

type Props = { signalSlug: string; backQuery?: string };
type Publication = PublicSignal['supportingPublications'][number];

function PublicationItems({
    items,
    bookSlugs,
    booksLoading,
}: {
    items: Publication[];
    bookSlugs: ReadonlySet<string>;
    booksLoading: boolean;
}) {
    return (
        <ul className={styles.publicationItems}>
            {items.map((publication) => {
                const libraryHref =
                    publication.type === 'book' && publication.slug && bookSlugs.has(publication.slug)
                        ? '/library/' + encodeURIComponent(publication.slug)
                        : null;
                return (
                    <li key={publication.id}>
                        {libraryHref ? (
                            <Link className={styles.publicationItem} href={libraryHref}>
                                {publication.title}
                            </Link>
                        ) : publication.type === 'book' && booksLoading && publication.slug ? (
                            <span className={styles.publicationItem}>{publication.title}</span>
                        ) : publication.url ? (
                            <a
                                className={styles.publicationItem}
                                href={publication.url}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                {publication.title} <span aria-hidden="true">↗</span>
                            </a>
                        ) : (
                            <span className={styles.publicationItem}>{publication.title}</span>
                        )}
                    </li>
                );
            })}
        </ul>
    );
}

function SupportingPublications({ publications }: { publications: PublicSignal['supportingPublications'] }) {
    const { books: libraryBooks, listBooks: booksQuery } = useListBooks();
    const bookSlugs = new Set(libraryBooks.map((book) => book.slug));
    const books = publications.filter((publication) => publication.type === 'book');
    const articles = publications.filter((publication) => publication.type === 'article');
    return (
        <section className={styles.asideCard} aria-labelledby="supporting-publications-heading">
            <h2 id="supporting-publications-heading">{copy.detail.publications}</h2>
            <div className={styles.asideDivider} />
            {books.length > 0 && (
                <section className={styles.publicationGroup}>
                    <h3>{copy.detail.publicationGroups.books}</h3>
                    <PublicationItems items={books} bookSlugs={bookSlugs} booksLoading={booksQuery.isPending} />
                </section>
            )}
            {articles.length > 0 && (
                <section className={styles.publicationGroup}>
                    <h3>{copy.detail.publicationGroups.articles}</h3>
                    <PublicationItems items={articles} bookSlugs={bookSlugs} booksLoading={false} />
                </section>
            )}
        </section>
    );
}

export function SignalDetail({ signalSlug, backQuery }: Props) {
    const backHref = backQuery ? '/signals?' + backQuery : '/signals';
    const { signal, getSignal: query } = useGetSignal(signalSlug);

    if (query.isPending) {
        return (
            <div className={styles.state} role="status">
                {copy.detail.loading}
            </div>
        );
    }

    if (query.isError) {
        const notFound = 'status' in query.error && query.error.status === 404;
        return (
            <div className={styles.state} role="alert">
                <h1>{notFound ? copy.detail.notFound : copy.detail.error}</h1>
                {!notFound && <p>{query.error.message}</p>}
                {!notFound && (
                    <button type="button" onClick={() => void query.refetch()}>
                        {copy.detail.retry}
                    </button>
                )}
                <p>
                    <Link href={backHref}>{copy.detail.catalog}</Link>
                </p>
            </div>
        );
    }

    if (!signal) return null;

    const details = [
        { title: copy.detail.fields.description, body: signal.description },
        { title: copy.detail.fields.problem, body: signal.problem },
        { title: copy.detail.fields.consequences, body: signal.consequences },
        { title: copy.detail.fields.detection, body: signal.detection },
        { title: copy.detail.fields.remediation, body: signal.remediation },
        { title: copy.detail.fields.exceptions, body: signal.exceptions },
    ].filter((item) => item.body);

    const facets = [
        { label: copy.detail.facets.architectureStyles, values: signal.architectureStyles },
        { label: copy.detail.facets.languages, values: signal.languages },
        { label: copy.detail.facets.frameworks, values: signal.frameworks },
        { label: copy.detail.facets.runtimes, values: signal.runtimes },
        { label: copy.detail.facets.ecosystems, values: signal.ecosystems },
        { label: copy.detail.facets.tools, values: signal.tools },
        { label: copy.detail.facets.agentEnvironments, values: signal.agentEnvironments },
    ].filter(({ values }) => values.length > 0);

    return (
        <article className={styles.detailPage}>
            <div className={styles.detailTopLine}>
                <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
                    <Link href={backHref}>{copy.detail.catalog}</Link>
                    <span className={styles.breadcrumbSeparator} aria-hidden="true">
                        /
                    </span>
                    <Link href={'/signals?category=' + encodeURIComponent(signal.category)}>
                        {categoryLabel(signal.category)}
                    </Link>
                    <span className={styles.breadcrumbSeparator} aria-hidden="true">
                        /
                    </span>
                    <span className={styles.breadcrumbCurrent} aria-current="page">
                        <code>{signal.code}</code> {signal.name}
                    </span>
                </nav>
                <span className={styles.detailOrigin}>
                    {copy.detail.origin} {copy.detail.sourceLabels[signal.source]}
                </span>
            </div>
            <header className={styles.detailHeader}>
                <h1>{signal.name}</h1>
                <p className={styles.detailSummary}>{signal.summary}</p>
            </header>

            <div className={styles.detailLayout}>
                <div className={styles.detailSections}>
                    {details.map(({ title, body }) => (
                        <section className={styles.detailSection} key={title}>
                            <h2>{title}</h2>
                            <p>{body}</p>
                        </section>
                    ))}
                </div>

                <aside className={styles.detailAside}>
                    <section className={styles.asideCard} aria-labelledby="signal-attributes-heading">
                        <h2 id="signal-attributes-heading">{copy.detail.attributes}</h2>
                        <div className={styles.asideDivider} />
                        <section className={styles.attribute}>
                            <h3>{copy.detail.category}</h3>
                            <div className={styles.tags}>
                                <Link href={'/signals?category=' + encodeURIComponent(signal.category)}>
                                    {categoryLabel(signal.category)}
                                </Link>
                            </div>
                        </section>
                        <section className={styles.attribute}>
                            <h3>{copy.detail.areas}</h3>
                            <div className={styles.tags}>
                                {signal.areas.map((area) => (
                                    <Link key={area} href={'/signals?area=' + encodeURIComponent(area)}>
                                        {areaLabel(area)}
                                    </Link>
                                ))}
                            </div>
                        </section>
                        {facets.map(({ label, values }) => (
                            <section className={styles.attribute} key={label}>
                                <h3>{label}</h3>
                                <div className={styles.tags}>
                                    {values.map((value) => (
                                        <span key={value}>{value}</span>
                                    ))}
                                </div>
                            </section>
                        ))}
                        {signal.reporter && (
                            <section className={styles.attribute}>
                                <h3>{copy.detail.reporter}</h3>
                                <a
                                    className={styles.reporterLink}
                                    href={
                                        'https://www.linkedin.com/in/' + encodeURIComponent(signal.reporter.linkedinId)
                                    }
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    {signal.reporter.firstName} {signal.reporter.lastName} ↗
                                </a>
                            </section>
                        )}
                    </section>
                    {signal.supportingPublications.length > 0 && (
                        <SupportingPublications publications={signal.supportingPublications} />
                    )}
                </aside>
            </div>
            <SignalStatistics statistics={signal.statistics} />
            <p className={styles.detailReminder}>
                <strong>Remember:</strong> {copy.detail.reminder}
            </p>
        </article>
    );
}
