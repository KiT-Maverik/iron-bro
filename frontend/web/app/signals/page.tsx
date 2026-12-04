import type { Metadata } from 'next';
import Link from 'next/link';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { createApiQueryClient } from '@iron-bro/api-hooks/query-client';
import { publicQueryOptions } from '@iron-bro/api-hooks/query-options';
import { SiteFooter, SiteHeader } from '../_components/SiteChrome';
import { signalsPageContent } from '../../content/signals.content';
import { browserMocksEnabled, serverCatalogOptions } from '../../seo/serverCatalog';
import { getSiteOrigin } from '../../seo/siteOrigin';
import { SignalCatalog } from './_components/SignalCatalog';
import { CATALOG_PAGE_SIZE, resolveCatalogFilters, catalogSearchQuery } from './_utils/catalog';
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
    const params = await searchParams;
    const filters = resolveCatalogFilters(params);
    const backQuery = catalogSearchQuery(filters, params.category === 'all');
    const breadcrumbLocation = filters.category
        ? categoryLabel(filters.category)
        : filters.area
          ? areaLabel(filters.area)
          : filters.setId
            ? 'Signal set'
            : 'All signals';

    let catalog = (
        <SignalCatalog key={backQuery} filters={filters} backQuery={backQuery} categories={signalCategories} />
    );
    if (!browserMocksEnabled) {
        const queryClient = createApiQueryClient();
        const listInput = { ...filters, limit: CATALOG_PAGE_SIZE };
        await queryClient.fetchQuery({ ...publicQueryOptions.signals(listInput, serverCatalogOptions), retry: false });
        if (filters.setId) await queryClient.prefetchQuery(publicQueryOptions.sets(serverCatalogOptions));
        catalog = <HydrationBoundary state={dehydrate(queryClient)}>{catalog}</HydrationBoundary>;
    }

    return (
        <div className={siteStyles.site}>
            <SiteHeader />
            <main className={styles.main}>
                <div className={siteStyles.container}>
                    <header className={styles.intro}>
                        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
                            <Link href="/signals?category=all">Iron Bro Skills Catalog</Link>
                            <span aria-hidden="true">/</span>
                            <span aria-current="page">{breadcrumbLocation}</span>
                        </nav>
                        <h1>
                            {signalsPageContent.catalog.title.primary}{' '}
                            <span>{signalsPageContent.catalog.title.accent}</span>
                        </h1>
                        <p>{signalsPageContent.catalog.intro}</p>
                    </header>
                    {catalog}
                </div>
            </main>
            <SiteFooter />
        </div>
    );
}
