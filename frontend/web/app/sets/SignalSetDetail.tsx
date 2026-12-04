'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useGetSignalSet, useListBooks } from '@iron-bro/api-hooks/endpoints/visitor';

import { PageHeader } from '../_components/PageHeader';
import { Tab, TabPanel } from '../_components/TabPanel';
import { SignalCatalog } from '../signals/_components/SignalCatalog';
import { signalCategories } from '../signals/_utils/categories';
import type { CatalogFilters, CatalogPagination } from '../signals/_utils/catalog';
import { buildSignalSetReviewPrompt } from '../../content/signalSetPrompt';
import { SignalSetAnalytics } from './SignalSetAnalytics';
import { SignalSetStats } from './SignalSetStats';
import styles from './setDetails.module.css';

type SetTab = 'signals' | 'performance' | 'stats';

export function SignalSetDetail({
    setId,
    filters,
    pagination,
    backQuery,
}: {
    setId: string;
    filters: CatalogFilters;
    pagination: CatalogPagination;
    backQuery: string;
}) {
    const [tab, setTab] = useState<SetTab>('signals');
    const { set, getSignalSet: query } = useGetSignalSet(setId);
    const { books } = useListBooks();

    if (query.isPending) return <p role="status">Loading signal set…</p>;
    if (query.isError)
        return (
            <section role="alert" className={styles.error}>
                <p>
                    {'status' in query.error && query.error.status === 404
                        ? 'Signal set not found.'
                        : 'Could not load the signal set.'}
                </p>
                <Link href="/sets">Back to Signal Sets</Link>
            </section>
        );
    if (!set) return <p role="status">Signal set not found.</p>;

    const sourceBook = books.find((item) => item.signalSetId === set.id);
    const promptText = buildSignalSetReviewPrompt({ id: set.id, name: set.name });
    const description = set.description ?? 'A curated collection of engineering signals for contextual code review.';
    const breadcrumbs = [
        { text: 'Iron Bro', href: '/' },
        { text: 'Signal Sets', href: '/sets' },
    ];

    return (
        <article className={styles.page}>
            <PageHeader
                className={styles.header}
                breadcrumbs={breadcrumbs}
                title={set.name}
                description={description}
                showPrompt
                promptText={promptText}
                promptLabels={{
                    copyButton: 'Copy prompt',
                    copiedButton: 'Copied!',
                    noteLine1: 'Want to review your code?',
                    noteLine2: 'Give this set to your agent.',
                    previewTitle: 'Review this Signal Set with your agent',
                    previewDescription:
                        'The prompt identifies this set and tells your agent how to fetch it securely through Iron Bro MCP.',
                }}
            />
            <TabPanel<SetTab>
                value={tab}
                onChange={setTab}
                ariaLabel="Signal Set sections"
                panelId="signal-set-tab-content"
                id="signal-set-tabs"
            >
                <Tab value="signals">Signals</Tab>
                <Tab value="performance">Performance</Tab>
                <Tab value="stats">Stats</Tab>
            </TabPanel>
            <div
                id="signal-set-tab-content"
                className={styles.tabContent}
                role="tabpanel"
                aria-labelledby={`signal-set-tabs-tab-${['signals', 'performance', 'stats'].indexOf(tab)}`}
                tabIndex={0}
            >
                {tab === 'signals' && (
                    <SignalCatalog
                        filters={filters}
                        pagination={pagination}
                        allCategories
                        backQuery={backQuery}
                        categories={signalCategories}
                        basePath={`/sets/${encodeURIComponent(set.id)}`}
                        selectionName={set.name}
                    />
                )}
                {tab === 'performance' && <SignalSetAnalytics setId={set.id} />}
                {tab === 'stats' && (
                    <SignalSetStats
                        set={set}
                        sourceBook={sourceBook ? { slug: sourceBook.slug, title: sourceBook.title } : undefined}
                    />
                )}
            </div>
        </article>
    );
}
