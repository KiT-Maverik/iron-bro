import type { Metadata } from 'next';
import { connection } from 'next/server';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { createApiQueryClient } from '@iron-bro/api-hooks/query-client';
import { publicQueryOptions } from '@iron-bro/api-hooks/query-options';
import {
    ListSignalSets_Input_Schema,
    PaginationPage_Schema,
    PaginationPageSize_Schema,
    catalogFacetKeys,
} from '@iron-bro/contracts/api';
import type { SignalSetDirectoryFilters } from './setTypes';
import { SiteFooter, SiteHeader } from '../_components/SiteChrome';
import { PageHeader } from '../_components/PageHeader';
import { serverCatalogListOptions } from '../../seo/serverCatalog';
import { getSiteOrigin } from '../../seo/siteOrigin';
import { SignalSetsList } from './SignalSetsList';
import { SignalSetsDirectory } from './SignalSetsDirectory';
import siteStyles from '../page.module.css';
import styles from '../signals/signals.module.css';
import setStyles from './sets.module.css';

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
    const parsedPage =
        typeof params.page === 'string' && /^[1-9]\d*$/.test(params.page)
            ? PaginationPage_Schema.safeParse(params.page)
            : null;
    const page = parsedPage?.success ? parsedPage.data : 1;

    const selected = ListSignalSets_Input_Schema.safeParse({
        limit: pageSize,
        page,
        type: typeof params.type === 'string' ? params.type : undefined,
        category: typeof params.category === 'string' ? params.category : undefined,
        area: typeof params.area === 'string' ? params.area : undefined,
        ...Object.fromEntries(
            catalogFacetKeys.map((key) => [key, typeof params[key] === 'string' ? params[key] : undefined]),
        ),
        sortBy: typeof params.sortBy === 'string' ? params.sortBy : undefined,
        sortOrder: typeof params.sortOrder === 'string' ? params.sortOrder : undefined,
    });
    const parsed = selected.success ? selected.data : ListSignalSets_Input_Schema.parse({ limit: pageSize, page });
    const filters: SignalSetDirectoryFilters = {
        type: parsed.type,
        category: parsed.category,
        area: parsed.area,
        architectureStyles: parsed.architectureStyles,
        languages: parsed.languages,
        frameworks: parsed.frameworks,
        runtimes: parsed.runtimes,
        ecosystems: parsed.ecosystems,
        tools: parsed.tools,
        agentEnvironments: parsed.agentEnvironments,
        sortBy: parsed.sortBy ?? 'weight',
        sortOrder: parsed.sortOrder ?? 'desc',
    };

    const queryClient = createApiQueryClient();
    await queryClient.fetchQuery({
        ...publicQueryOptions.sets(serverCatalogListOptions, { limit: pageSize, page, ...filters }),
        retry: false,
    });
    const listing = (
        <HydrationBoundary state={dehydrate(queryClient)}>
            <SignalSetsList page={page} pageSize={pageSize} filters={filters} />
        </HydrationBoundary>
    );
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
                        description={
                            <>
                                Engineering’s best ideas. At your agent’s disposal.
                                <span className={setStyles.heroUpdate}>Iron Bro keeps them up to date.</span>
                            </>
                        }
                    />
                    <SignalSetsDirectory key={JSON.stringify(filters)} filters={filters} pageSize={pageSize}>
                        {listing}
                    </SignalSetsDirectory>
                </div>
            </main>
            <SiteFooter />
        </div>
    );
}
