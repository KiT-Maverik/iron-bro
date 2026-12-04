'use client';

import Link from 'next/link';

import { useGetSignal } from '@iron-bro/api-hooks/endpoints/visitor/signals';
import type { SignalCategory, SignalArea } from '../_utils/categories';
import { categoryLabel, areaLabel } from '../_utils/categoryLabel';
import { SignalStatistics } from './SignalStatistics';
import { signalsPageContent as copy } from '../../../content/signals.content';
import styles from '../signals.module.css';

type Props = {
    signalId: string;
    backQuery?: string;
    category: SignalCategory | null;
    area: SignalArea | null;
    setId?: string;
};

export function SignalDetail({ signalId, category, area, setId, backQuery }: Props) {
    const { signal, getSignal: query } = useGetSignal(signalId);
    const fallbackCategory = category ?? signal?.category ?? 'AIE';
    const backLink = backQuery
        ? '/signals?' + backQuery
        : setId
          ? `/signals?setId=${encodeURIComponent(setId)}`
          : area && !category
            ? `/signals?area=${encodeURIComponent(area)}`
            : `/signals?category=${encodeURIComponent(fallbackCategory)}`;

    if (query.isPending) {
        return (
            <div className={styles.detailPage}>
                <Link className={styles.back} href={backLink}>
                    ← {copy.detail.backToCatalog}
                </Link>
                <div className={styles.state} role="status">
                    {copy.detail.loading}
                </div>
            </div>
        );
    }

    if (query.isError) {
        const notFound = 'status' in query.error && query.error.status === 404;
        return (
            <div className={styles.detailPage}>
                <Link className={styles.back} href={backLink}>
                    ← {copy.detail.backToCatalog}
                </Link>
                <div className={styles.state} role="alert">
                    <h1>{notFound ? copy.detail.notFound : copy.detail.error}</h1>
                    {!notFound && <p>{query.error.message}</p>}
                    {!notFound && (
                        <button type="button" onClick={() => void query.refetch()}>
                            {copy.detail.retry}
                        </button>
                    )}
                </div>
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
            <Link className={styles.back} href={backLink}>
                ← {copy.detail.backToCatalog}
            </Link>
            <header className={styles.detailHeader}>
                <span className={styles.eyebrow}>{copy.detail.eyebrow}</span>
                <div className={styles.detailMeta}>
                    <code>{signal.code}</code>
                    <span>
                        {copy.detail.origin}: {copy.detail.sourceLabels[signal.source]}
                    </span>
                </div>
                <h1>{signal.name}</h1>
                <p className={styles.detailSummary}>{signal.summary}</p>
                <div className={styles.tags}>
                    <Link href={`/signals?category=${encodeURIComponent(signal.category)}`}>
                        {categoryLabel(signal.category)}
                    </Link>
                    {signal.areas.map((item) => (
                        <Link href={`/signals?area=${encodeURIComponent(item)}`} key={item}>
                            {areaLabel(item)}
                        </Link>
                    ))}
                </div>
            </header>

            <div className={styles.note} role="note">
                {copy.detail.disclaimer}
            </div>

            <div className={styles.detailLayout}>
                <div className={styles.detailSections}>
                    {details.map(({ title, body }) => (
                        <section className={styles.detailSection} key={title}>
                            <h2>{title}</h2>
                            <p>{body}</p>
                        </section>
                    ))}
                    {signal.supportingPublications.length > 0 && (
                        <section className={styles.detailSection}>
                            <h2>{copy.detail.publications}</h2>
                            <ul className={styles.publications}>
                                {signal.supportingPublications.map(({ id, type, title, url, year, publisher }) => (
                                    <li key={id}>
                                        {url ? (
                                            <a href={url} target="_blank" rel="noopener noreferrer">
                                                {title} ↗
                                            </a>
                                        ) : (
                                            <span>{title}</span>
                                        )}
                                        {' · '}
                                        {type}
                                        {year ? ` · ${year}` : ''}
                                        {publisher ? ` · ${publisher}` : ''}
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}
                </div>

                <aside className={styles.applicability}>
                    <h2>{copy.detail.applicability}</h2>
                    {facets.map(({ label, values }) => (
                        <section className={styles.facet} key={label}>
                            <h3>{label}</h3>
                            <div className={styles.tags}>
                                {values.map((item) => (
                                    <span key={item}>{item}</span>
                                ))}
                            </div>
                        </section>
                    ))}
                    {signal.reporter && (
                        <section className={styles.facet}>
                            <h3>{copy.detail.reporter}</h3>
                            <a
                                href={`https://www.linkedin.com/in/${encodeURIComponent(signal.reporter.linkedinId)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                {signal.reporter.firstName} {signal.reporter.lastName} ↗
                            </a>
                        </section>
                    )}
                    <p className={styles.sourceNote}>{copy.detail.sourceNote}</p>
                </aside>
            </div>
            <SignalStatistics statistics={signal.statistics} />
        </article>
    );
}
