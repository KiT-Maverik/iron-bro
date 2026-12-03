'use client';

import { useState } from 'react';
import Link from 'next/link';

import { useListSignals } from '@iron-bro/api-hooks/endpoints/visitor/signals';
import { useListSignalSets } from '@iron-bro/api-hooks/endpoints/visitor';
import type { SignalCategory, SignalArea } from '../_utils/categories';
import { signalAreas } from '../_utils/categories';
import { categoryLabel, areaLabel } from '../_utils/categoryLabel';
import { signalsPageContent as copy } from '../../../content/signals.content';
import styles from '../signals.module.css';

import { CATALOG_PAGE_SIZE } from '../_utils/catalog';

type Props = {
    category?: SignalCategory;
    area?: SignalArea;
    setId?: string;
    categories: readonly SignalCategory[];
};

export function SignalCatalog({ category, area, setId, categories }: Props) {
    const [cursors, setCursors] = useState<(string | undefined)[]>([undefined]);
    const cursor = cursors[cursors.length - 1];
    const { sets } = useListSignalSets({ enabled: Boolean(setId) });
    const selectionName = setId
        ? (sets.find((set) => set.id === setId)?.name ?? setId)
        : category ? categoryLabel(category) : areaLabel(area!);
    const selectionKind = setId ? 'SET' : area && !category ? 'AREA' : 'CATEGORY';
    const detailQuery = new URLSearchParams({
        ...(setId ? { setId } : {}),
        ...(category ? { category } : {}),
        ...(area ? { area } : {}),
    }).toString();
    const {
        signals,
        nextCursor,
        listSignals: query,
    } = useListSignals({
        ...(category ? { category } : {}),
        ...(area ? { area } : {}),
        ...(setId ? { setId } : {}),
        limit: CATALOG_PAGE_SIZE,
        ...(cursor ? { cursor } : {}),
    });

    return (
        <div className={styles.catalogLayout}>
            <aside className={styles.sidebar} aria-label={copy.catalog.categoriesTitle}>
                <div className={styles.sidebarHeader}>
                    <h2>{copy.catalog.categoriesTitle}</h2>
                    <p>{copy.catalog.categoriesHelp}</p>
                </div>
                <nav className={styles.categories}>
                    <Link href="/sets" className={styles.category}>
                        Browse signal sets <span aria-hidden="true">↗</span>
                    </Link>
                    {categories.map((item) => (
                        <Link
                            href={`/signals?category=${encodeURIComponent(item)}`}
                            key={item}
                            aria-current={item === category ? 'page' : undefined}
                            className={item === category ? styles.categoryActive : styles.category}
                        >
                            <span>{categoryLabel(item)}</span>
                            <span aria-hidden="true">↗</span>
                        </Link>
                    ))}
                    <h3>Review areas</h3>
                    {signalAreas.map((item) => (
                        <Link href={`/signals?area=${encodeURIComponent(item)}`} key={item} className={area === item && !category ? styles.categoryActive : styles.category}>
                            <span>{areaLabel(item)}</span>
                        </Link>
                    ))}
                </nav>
            </aside>

            <section className={styles.results} aria-label={`${selectionName} signals`}>
                <div className={styles.resultsHeading}>
                    <div>
                        <span className={styles.eyebrow}>
                            {selectionKind} / {(setId ?? category ?? area ?? '').toUpperCase()}
                        </span>
                        <h2>
                            {copy.catalog.listTitle} <span>{selectionName}</span>
                        </h2>
                    </div>
                    <p>{copy.catalog.provisional}</p>
                </div>

                {query.isPending && (
                    <div className={styles.state} role="status">
                        {copy.catalog.listLoading}
                    </div>
                )}

                {query.isError && (
                    <div className={styles.state} role="alert">
                        <strong>{copy.catalog.listError}</strong>
                        <p>{query.error.message}</p>
                        <button type="button" onClick={() => void query.refetch()}>
                            {copy.catalog.retry}
                        </button>
                    </div>
                )}

                {query.isSuccess && signals.length === 0 && (
                    <div className={styles.state} role="status">
                        {copy.catalog.listEmpty}
                    </div>
                )}

                {query.isSuccess && signals.length > 0 && (
                    <>
                        <div className={styles.signalList}>
                            {signals.map((signal) => (
                                <article className={styles.signalCard} key={signal.id}>
                                    <div className={styles.signalMeta}>
                                        <code>{signal.code}</code>
                                        <span>
                                            {signal.source === 'human'
                                                ? copy.detail.sourceLabels.human
                                                : copy.detail.sourceLabels.ai}{' '}
                                            / PROPOSED
                                        </span>
                                    </div>
                                    <h3>
                                        <Link href={`/signals/${encodeURIComponent(signal.id)}?${detailQuery}`}>
                                            {signal.name}
                                        </Link>
                                    </h3>
                                    <p>{signal.summary}</p>
                                    <div className={styles.cardBottom}>
                                        <div className={styles.tags}>
                                            <span>{categoryLabel(signal.category)}</span>
                                            {signal.areas.map((item) => <span key={item}>{areaLabel(item)}</span>)}
                                        </div>
                                        <Link href={`/signals/${encodeURIComponent(signal.id)}?${detailQuery}`}>
                                            {copy.catalog.openSignal} <span aria-hidden="true">↗</span>
                                        </Link>
                                    </div>
                                </article>
                            ))}
                        </div>
                        <div className={styles.pagination}>
                            <button
                                type="button"
                                disabled={cursors.length === 1 || query.isFetching}
                                onClick={() => setCursors((previous) => previous.slice(0, -1))}
                            >
                                <span aria-hidden="true">←</span> {copy.catalog.previous}
                            </button>
                            <span aria-live="polite">
                                {copy.catalog.page} {cursors.length}
                            </span>
                            <button
                                type="button"
                                disabled={!nextCursor || query.isFetching}
                                onClick={() => {
                                    if (nextCursor) setCursors((previous) => [...previous, nextCursor]);
                                }}
                            >
                                {copy.catalog.next} <span aria-hidden="true">→</span>
                            </button>
                        </div>
                    </>
                )}
                <p className={styles.footnote}>{copy.catalog.moreInfo}</p>
            </section>
        </div>
    );
}
