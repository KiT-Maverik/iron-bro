import type { Metadata } from 'next';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { createApiQueryClient } from '@iron-bro/api-hooks/query-client';
import { publicQueryOptions } from '@iron-bro/api-hooks/query-options';
import { splitCatalogFilter } from '@iron-bro/contracts/api';
import { SiteFooter, SiteHeader } from '../_components/SiteChrome';
import { getNavigationIdentity } from '../_components/navigationSession.server';
import { PageHeader } from '../_components/PageHeader';
import { signalsPageContent } from '../../content/signals.content';
import { serverCatalogListOptions, serverCatalogOptions } from '../../seo/serverCatalog';
import { getSiteOrigin } from '../../seo/siteOrigin';
import { SignalCatalog } from './_components/SignalCatalog';
import { resolveCatalogPagination, resolveCatalogFilters, catalogSearchQuery } from './_utils/catalog';
import { signalCategories } from './_utils/categories';
import { categoryLabel, areaLabel } from './_utils/categoryLabel';
import siteStyles from '../page.module.css';
import styles from './signals.module.css';

export const metadata: Metadata = {
    ...signalsPageContent.catalog.seo,
    ...(getSiteOrigin()
        ? {
              alternates: { canonical: '/signals' },
              openGraph: { ...signalsPageContent.catalog.seo, url: '/signals' },
          }
        : {}),
};

type PageProps = {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function SignalsPage({ searchParams }: PageProps) {
    const [params, identity] = await Promise.all([searchParams, getNavigationIdentity()]);
    const filters = resolveCatalogFilters(params);
    const pagination = resolveCatalogPagination(params);
    const allCategories = params.category === 'all';
    const backQuery = catalogSearchQuery(filters, allCategories, pagination);
    const breadcrumbLocation = filters.category
        ? splitCatalogFilter(filters.category).map(categoryLabel).join(', ')
        : filters.area
          ? splitCatalogFilter(filters.area).map(areaLabel).join(', ')
          : filters.setId
            ? 'Signal set'
            : null;
    const queryClient = createApiQueryClient();
    const listInput = { ...filters, limit: pagination.pageSize, page: pagination.page };
    await queryClient.fetchQuery({
        ...publicQueryOptions.signals(listInput, serverCatalogListOptions),
        retry: false,
    });
    if (filters.setId) await queryClient.prefetchQuery(publicQueryOptions.set(filters.setId, serverCatalogOptions));
    const catalog = (
        <HydrationBoundary state={dehydrate(queryClient)}>
            <SignalCatalog
                filters={filters}
                pagination={pagination}
                allCategories={allCategories}
                backQuery={backQuery}
                categories={signalCategories}
                canAddToSet={identity === 'human'}
            />
        </HydrationBoundary>
    );

    return (
        <div className={siteStyles.site}>
            <SiteHeader />
            <main className={styles.main}>
                <div className={siteStyles.container}>
                    <PageHeader
                        className={styles.intro}
                        breadcrumbs={[
                            { text: 'Iron Bro', href: '/' },
                            { text: 'Signals' },
                            ...(breadcrumbLocation ? [{ text: breadcrumbLocation }] : []),
                        ]}
                        title={
                            <>
                                {signalsPageContent.catalog.title.primary}{' '}
                                <span>{signalsPageContent.catalog.title.accent}</span>
                            </>
                        }
                        description={signalsPageContent.catalog.intro}
                    />
                    {catalog}
                </div>
            </main>
            <SiteFooter />
        </div>
    );
}
