'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useGetSignalSet } from '@iron-bro/api-hooks/endpoints/visitor';

import { PageHeader } from '../_components/PageHeader';
import { Tab, TabPanel } from '../_components/TabPanel';
import { SignalCatalog } from '../signals/_components/SignalCatalog';
import { signalCategories } from '../signals/_utils/categories';
import type { CatalogFilters, CatalogPagination } from '../signals/_utils/catalog';
import { catalogSearchQuery } from '../signals/_utils/catalog';
import { buildSignalSetReviewPrompt } from '../../content/signalSetPrompt';
import { SignalSetStats } from './SignalSetStats';
import { SignalSetAnalytics } from './SignalSetAnalytics';
import styles from './setDetails.module.css';

type SetTab = 'signals' | 'performance' | 'stats';

export function SignalSetDetail({
    setId,
    filters,
    pagination,
    canAddToSet = false,
}: {
    setId: string;
    filters: CatalogFilters;
    pagination: CatalogPagination;
    canAddToSet?: boolean;
}) {
    const [tab, setTab] = useState<SetTab>('signals');
    const { set, getSignalSet: query } = useGetSignalSet(setId);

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

    // In MSW mode the route is a slug, so the resolved set UUID must own catalog filters.
    const scopedFilters = { ...filters, setId: set.id };
    const backQuery = catalogSearchQuery(scopedFilters, true, pagination);
    const promptText = buildSignalSetReviewPrompt({ id: set.id, name: set.name });
    const description = set.description ?? 'A curated collection of engineering signals for contextual code review.';

    return (
        <article className={styles.page}>
            <PageHeader
                className={styles.header}
                breadcrumbs={[
                    { text: 'Iron Bro', href: '/' },
                    { text: 'Signal Sets', href: '/sets' },
                ]}
                title={set.name}
                description={description}
                showPrompt
                promptText={promptText}
                promptLabels={{
                    copyButton: 'Copy prompt',
                    copiedButton: 'Copied!',
                    noteLine1: 'Want to use this set?',
                    noteLine2: 'Give this prompt to your agent.',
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
                <Tab value="stats">Stats</Tab>
                <Tab value="performance">Performance</Tab>
            </TabPanel>
            <div
                id="signal-set-tab-content"
                className={styles.tabContent}
                role="tabpanel"
                aria-labelledby={`signal-set-tabs-tab-${['signals', 'stats', 'performance'].indexOf(tab)}`}
                tabIndex={0}
            >
                {tab === 'signals' && (
                    <SignalCatalog
                        filters={scopedFilters}
                        pagination={pagination}
                        allCategories
                        backQuery={backQuery}
                        categories={signalCategories}
                        basePath={`/sets/${encodeURIComponent(set.slug)}`}
                        selectionName={set.name}
                        canAddToSet={canAddToSet}
                    />
                )}
                {tab === 'stats' && <SignalSetStats set={set} />}
                {tab === 'performance' && <SignalSetAnalytics statistics={set.statistics} />}
            </div>
        </article>
    );
}
