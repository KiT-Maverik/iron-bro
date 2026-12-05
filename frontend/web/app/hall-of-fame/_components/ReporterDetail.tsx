'use client';

import { useState } from 'react';
import Link from 'next/link';
import { DEFAULT_PAGE_SIZE } from '@iron-bro/contracts/api';
import { PublicApiError } from '@iron-bro/api';
import { useGetReporter } from '@iron-bro/api-hooks/endpoints/visitor/reporters';
import { hallOfFameContent as copy } from '../../../content/hallOfFame.content';
import styles from '../hall-of-fame.module.css';

const PAGE_SIZE = DEFAULT_PAGE_SIZE;

export function ReporterDetail({ reporterId }: { reporterId: string }) {
    const [offset, setOffset] = useState(0);
    const {
        reporter,
        signals,
        hasMore,
        getReporter: query,
    } = useGetReporter({
        id: reporterId,
        limit: PAGE_SIZE,
        offset,
    });
    const name = reporter
        ? reporter.firstName && reporter.lastName
            ? `${reporter.firstName} ${reporter.lastName}`
            : reporter.displayName
        : '';
    const initials = name
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0] ?? '')
        .join('')
        .toUpperCase();

    return (
        <article className={styles.detail}>
            <Link className={styles.back} href="/hall-of-fame">
                ← {copy.profile.back}
            </Link>

            {query.isPending && (
                <div className={styles.state} role="status">
                    {copy.profile.loading}
                </div>
            )}

            {query.isError && (
                <div className={styles.state} role="alert">
                    <h1>
                        {query.error instanceof PublicApiError && query.error.status === 404
                            ? copy.profile.notFound
                            : copy.profile.error}
                    </h1>
                    {!(query.error instanceof PublicApiError && query.error.status === 404) && (
                        <>
                            <p>{query.error.message}</p>
                            <button type="button" onClick={() => void query.refetch()}>
                                {copy.profile.retry}
                            </button>
                        </>
                    )}
                </div>
            )}

            {query.isSuccess && reporter && (
                <>
                    <header className={styles.profileHero}>
                        <span className={styles.eyebrow}>{copy.profile.eyebrow}</span>
                        <div className={styles.profileIdentity}>
                            <div className={styles.largeAvatar} aria-hidden="true">
                                {initials}
                            </div>
                            <div className={styles.profileTitle}>
                                <h1>{name}</h1>
                                {reporter.linkedinId ? (
                                    <a
                                        href={`https://www.linkedin.com/in/${encodeURIComponent(reporter.linkedinId)}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        LinkedIn profile <span aria-hidden="true">↗</span>
                                    </a>
                                ) : (
                                    <span>
                                        {reporter.identityType === 'iron-bro' ? 'Iron Bro' : 'Meatbag'} · self-declared
                                    </span>
                                )}
                            </div>
                            <div className={styles.profileTotal}>
                                <strong>{reporter.publishedSignalCount}</strong>
                                <span>{copy.profile.published}</span>
                            </div>
                        </div>
                    </header>

                    <section className={styles.contributions} aria-labelledby="reported-signals-title">
                        <div className={styles.contributionsHeading}>
                            <div>
                                <span className={styles.eyebrow}>CONTRIBUTIONS / PUBLIC</span>
                                <h2 id="reported-signals-title">{copy.profile.signalsTitle}</h2>
                                <p>{copy.profile.signalsSubtitle}</p>
                            </div>
                        </div>

                        {signals.length === 0 && (
                            <div className={styles.state} role="status">
                                {copy.profile.empty}
                            </div>
                        )}

                        {signals.length > 0 && (
                            <div className={styles.contributionList}>
                                {signals.map((signal) => (
                                    <article className={styles.signalCard} key={signal.id}>
                                        <div className={styles.signalMeta}>
                                            <code>{signal.id}</code>
                                            <span>{signal.source === 'human' ? 'HUMAN ORIGIN' : 'AI ORIGIN'}</span>
                                        </div>
                                        <h3>
                                            <Link href={`/signals/${encodeURIComponent(signal.id)}`}>
                                                {signal.name} <span aria-hidden="true">↗</span>
                                            </Link>
                                        </h3>
                                        <p>{signal.summary}</p>
                                        <div className={styles.categoryList}>
                                            <Link href={`/signals?category=${encodeURIComponent(signal.category)}`}>
                                                {signal.category}
                                            </Link>
                                            {signal.areas.map((area) => (
                                                <Link key={area} href={`/signals?area=${encodeURIComponent(area)}`}>
                                                    {area}
                                                </Link>
                                            ))}
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}

                        {(offset > 0 || hasMore) && (
                            <nav className={styles.pagination} aria-label="Reporter signal pages">
                                <button
                                    type="button"
                                    disabled={offset === 0 || query.isFetching}
                                    onClick={() => setOffset((previous) => Math.max(0, previous - PAGE_SIZE))}
                                >
                                    ← {copy.list.previous}
                                </button>
                                <span>
                                    {offset + 1}–{Math.min(offset + PAGE_SIZE, reporter.publishedSignalCount)} of{' '}
                                    {reporter.publishedSignalCount}
                                </span>
                                <button
                                    type="button"
                                    disabled={!hasMore || query.isFetching || offset + PAGE_SIZE > 10000}
                                    onClick={() => setOffset((previous) => previous + PAGE_SIZE)}
                                >
                                    {copy.list.next} →
                                </button>
                            </nav>
                        )}
                        <p className={styles.privacyNote}>{copy.profile.privacy}</p>
                    </section>
                </>
            )}
        </article>
    );
}
