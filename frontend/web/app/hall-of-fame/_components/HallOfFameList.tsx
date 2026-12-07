'use client';

import { useState } from 'react';
import Link from 'next/link';
import { DEFAULT_PAGE_SIZE } from '@iron-bro/contracts/api';
import { useListReporters } from '@iron-bro/api-hooks/endpoints/visitor/reporters';
import { EmptyState } from '../../_components/EmptyState';
import { hallOfFameContent as copy } from '../../../content/hallOfFame.content';
import styles from '../hall-of-fame.module.css';

const PAGE_SIZE = DEFAULT_PAGE_SIZE;
const profileLink = (id: string) => `/hall-of-fame/${encodeURIComponent(id)}`;

export function HallOfFameList() {
    const [offset, setOffset] = useState(0);
    const {
        reporters,
        total,
        hasMore,
        listReporters: query,
    } = useListReporters({
        limit: PAGE_SIZE,
        offset,
    });

    return (
        <section className={styles.directory} aria-label="Iron Bro family contributors">
            {query.isPending && (
                <div className={styles.state} role="status">
                    {copy.list.loading}
                </div>
            )}

            {query.isError && (
                <div className={styles.state} role="alert">
                    <strong>{copy.list.error}</strong>
                    <p>{query.error.message}</p>
                    <button type="button" onClick={() => void query.refetch()}>
                        {copy.list.retry}
                    </button>
                </div>
            )}

            {query.isSuccess && reporters.length === 0 && (
                <EmptyState message={offset === 0 ? copy.list.empty : copy.list.end} />
            )}

            {query.isSuccess && reporters.length > 0 && (
                <ul className={styles.reporterList}>
                    {reporters.map((reporter) => {
                        const name =
                            reporter.firstName && reporter.lastName
                                ? `${reporter.firstName} ${reporter.lastName}`
                                : reporter.displayName;
                        const initials = name
                            .split(/\s+/)
                            .slice(0, 2)
                            .map((part) => part[0] ?? '')
                            .join('');
                        const linkedinHref = reporter.linkedinId
                            ? `https://www.linkedin.com/in/${encodeURIComponent(reporter.linkedinId)}`
                            : null;
                        return (
                            <li key={reporter.id} className={styles.reporterRow}>
                                        <div className={styles.person}>
                                    <span className={styles.avatar} aria-hidden="true">
                                        {initials.toUpperCase()}
                                    </span>
                                    <div className={styles.personInfo}>
                                        <Link className={styles.personName} href={profileLink(reporter.id)}>
                                            {name}
                                        </Link>
                                        {linkedinHref ? (
                                            <a
                                                className={styles.linkedIn}
                                                href={linkedinHref}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                {copy.list.linkedIn} <span aria-hidden="true">↗</span>
                                            </a>
                                        ) : (
                                            <span className={styles.linkedIn}>
                                                {reporter.identityType === 'iron-bro' ? 'Iron Bro' : 'Meatbag'} ·
                                                self-declared
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div className={styles.rowEnd}>
                                    <div className={styles.signalCount}>
                                        <strong>{reporter.publishedSignalCount}</strong>
                                        <span>signals</span>
                                    </div>
                                    <Link
                                        className={styles.openLink}
                                        href={profileLink(reporter.id)}
                                        aria-label={`${copy.list.openProfile}: ${name}`}
                                    >
                                        <span aria-hidden="true">↗</span>
                                    </Link>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}

            {query.isSuccess && (offset > 0 || hasMore) && (
                <nav className={styles.pagination} aria-label="Contributor leaderboard pages">
                    <button
                        type="button"
                        disabled={offset === 0 || query.isFetching}
                        onClick={() => setOffset((previous) => Math.max(0, previous - PAGE_SIZE))}
                    >
                        ← {copy.list.previous}
                    </button>
                    <span>
                        #{offset + 1}–{Math.min(offset + PAGE_SIZE, total)} of {total}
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

        </section>
    );
}
