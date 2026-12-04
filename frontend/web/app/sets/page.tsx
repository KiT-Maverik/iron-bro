import type { Metadata } from 'next';
import { connection } from 'next/server';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { createApiQueryClient } from '@iron-bro/api-hooks/query-client';
import { publicQueryOptions } from '@iron-bro/api-hooks/query-options';
import { PaginationPage_Schema, PaginationPageSize_Schema } from '@iron-bro/contracts/api';
import { SiteFooter, SiteHeader } from '../_components/SiteChrome';
import { PageHeader } from '../_components/PageHeader';
import { browserMocksEnabled, serverCatalogListOptions } from '../../seo/serverCatalog';
import { getSiteOrigin } from '../../seo/siteOrigin';
import { SignalSetsList } from './SignalSetsList';
import { SignalSetsDirectory } from './SignalSetsDirectory';
import { parseSignalSetKind } from './setKinds';
import { hasSetFacetFilters, parseSetFacetFilters } from './setFilters';
import siteStyles from '../page.module.css';
import styles from '../signals/signals.module.css';

export const metadata: Metadata = {
    title: 'Signal sets — Iron Bro',
    description: 'Explore curated cross-category collections of code review signals.',
    ...(getSiteOrigin() ? { alternates: { canonical: '/sets' } } : {}),
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function SetsPage({ searchParams }: Props) {
    await connection();
    const params = await searchParams;
    const pageSize = PaginationPageSize_Schema.parse(params.pageSize);
    const kind = parseSignalSetKind(params.kind);
    const filters = parseSetFacetFilters(params);
    const parsedPage =
        typeof params.page === 'string' && /^[1-9]\d*$/.test(params.page)
            ? PaginationPage_Schema.safeParse(params.page)
            : null;
    const page = parsedPage?.success ? parsedPage.data : 1;

    let listing = <SignalSetsList page={page} pageSize={pageSize} kind={kind} filters={filters} />;
    if (!browserMocksEnabled) {
        const queryClient = createApiQueryClient();
        await queryClient.fetchQuery({
            ...publicQueryOptions.sets(serverCatalogListOptions, {
                limit: kind === 'all' && !hasSetFacetFilters(filters) ? pageSize : 24,
                page: kind === 'all' && !hasSetFacetFilters(filters) ? page : 1,
            }),
            retry: false,
        });
        listing = <HydrationBoundary state={dehydrate(queryClient)}>{listing}</HydrationBoundary>;
    }
    return (
        <div className={siteStyles.site}>
            <SiteHeader />
            <main className={styles.main}>
                <div className={siteStyles.container}>
                    <PageHeader
                        className={styles.intro}
                        breadcrumbs={[{ text: 'Iron Bro', href: '/' }, { text: 'Signal Sets' }]}
                        title={
                            <>
                                <span>Curated</span> Signal Sets
                            </>
                        }
                        description="The best engineering knowledge. At your agent's disposal. Iron Bro turns insights from essential books, industry legends, and leading tech publications into actionable signal sets — and keeps them up to date as new knowledge emerges."
                    />
                    <SignalSetsDirectory
                        key={[filters.category, filters.area, filters.languages, filters.frameworks].join('|')}
                        kind={kind}
                        filters={filters}
                        pageSize={pageSize}
                    >
                        {listing}
                    </SignalSetsDirectory>
                </div>
            </main>
            <SiteFooter />
        </div>
    );
}
