import type { Metadata } from 'next';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { createApiQueryClient } from '@iron-bro/api-hooks/query-client';
import { publicQueryOptions } from '@iron-bro/api-hooks/query-options';
import { SiteFooter, SiteHeader } from '../../_components/SiteChrome';
import { resolveCatalogFilters, resolveCatalogPagination, catalogSearchQuery } from '../../signals/_utils/catalog';
import { SignalSetDetail } from '../SignalSetDetail';
import {
    browserMocksEnabled,
    loadSet,
    serverCatalogOptions,
    serverCatalogListOptions,
} from '../../../seo/serverCatalog';
import { getSiteOrigin } from '../../../seo/siteOrigin';
import siteStyles from '../../page.module.css';
import styles from '../../signals/signals.module.css';

type Props = {
    params: Promise<{ id: string }>;
    searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { id } = await params;
    if (browserMocksEnabled) return { title: `Signal set ${id} — Iron Bro` };
    const set = await loadSet(id);
    const path = `/sets/${encodeURIComponent(set.id)}`;
    const description = (set.description ?? 'Explore a curated collection of engineering review signals.').slice(0, 160);
    return {
        title: `${set.name} — Iron Bro Signal Sets`,
        description,
        ...(getSiteOrigin() ? { alternates: { canonical: path }, openGraph: { title: set.name, description, url: path } } : {}),
    };
}

export default async function SetDetailsPage({ params, searchParams }: Props) {
    const [{ id }, query] = await Promise.all([params, searchParams]);
    // Never inherit the general catalog's implicit AIE category or a user-supplied setId.
    const filters = {
        ...resolveCatalogFilters({ ...query, category: query.category ?? 'all', setId: id }),
        setId: id,
    };
    const pagination = resolveCatalogPagination(query);
    const backQuery = catalogSearchQuery(filters, true, pagination);
    let detail = <SignalSetDetail setId={id} filters={filters} pagination={pagination} backQuery={backQuery} />;
    if (!browserMocksEnabled) {
        const queryClient = createApiQueryClient();
        await queryClient.fetchQuery({
            ...publicQueryOptions.set(id),
            queryFn: () => loadSet(id),
            retry: false,
        });
        await Promise.all([
            queryClient.prefetchQuery(publicQueryOptions.books(serverCatalogOptions)),
            queryClient.prefetchQuery(publicQueryOptions.setAnalytics(id, serverCatalogOptions)),
            queryClient.prefetchQuery(
                publicQueryOptions.signals(
                    { ...filters, limit: pagination.pageSize, page: pagination.page },
                    serverCatalogListOptions,
                ),
            ),
        ]);
        detail = <HydrationBoundary state={dehydrate(queryClient)}>{detail}</HydrationBoundary>;
    }
    return (
        <div className={siteStyles.site}>
            <SiteHeader />
            <main className={styles.main}>
                <div className={siteStyles.container}>{detail}</div>
            </main>
            <SiteFooter />
        </div>
    );
}
