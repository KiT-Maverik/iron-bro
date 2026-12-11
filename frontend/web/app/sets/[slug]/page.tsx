import type { Metadata } from 'next';
import { permanentRedirect } from 'next/navigation';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { createApiQueryClient } from '@iron-bro/api-hooks/query-client';
import { publicQueryOptions } from '@iron-bro/api-hooks/query-options';
import { SiteFooter, SiteHeader } from '../../_components/SiteChrome';
import { getNavigationIdentity } from '../../_components/navigationSession.server';
import { resolveCatalogFilters, resolveCatalogPagination } from '../../signals/_utils/catalog';
import { SignalSetDetail } from '../SignalSetDetail';
import { loadSet, serverCatalogListOptions } from '../../../seo/serverCatalog';
import { getSiteOrigin } from '../../../seo/siteOrigin';
import siteStyles from '../../page.module.css';
import styles from '../../signals/signals.module.css';

type Props = {
    params: Promise<{ slug: string }>;
    searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    const set = await loadSet(slug);
    const path = `/sets/${encodeURIComponent(set.slug)}`;
    const description = (set.description ?? 'Explore a curated collection of engineering review signals.').slice(
        0,
        160,
    );
    return {
        title: `${set.name} — Iron Bro Signal Sets`,
        description,
        ...(getSiteOrigin()
            ? { alternates: { canonical: path }, openGraph: { title: set.name, description, url: path } }
            : {}),
    };
}

export default async function SetDetailsPage({ params, searchParams }: Props) {
    const [{ slug }, query, identity] = await Promise.all([params, searchParams, getNavigationIdentity()]);

    // The public route uses the editorial slug; membership and analytics use the UUID.
    const set = await loadSet(slug);
    if (slug !== set.slug) {
        const preserved = new URLSearchParams();
        for (const [key, value] of Object.entries(query)) {
            if (key !== 'setId' && typeof value === 'string') preserved.set(key, value);
        }
        const suffix = preserved.toString();
        permanentRedirect(`/sets/${encodeURIComponent(set.slug)}${suffix ? `?${suffix}` : ''}`);
    }

    const setId = set.id;
    // Never inherit the general catalog's implicit AIE category or a user-supplied setId.
    const filters = {
        ...resolveCatalogFilters({ ...query, category: query.category ?? 'all', setId }),
        setId,
    };
    const pagination = resolveCatalogPagination(query);
    const queryClient = createApiQueryClient();
    await queryClient.fetchQuery({
        ...publicQueryOptions.set(setId),
        queryFn: () => loadSet(slug),
        retry: false,
    });
    const listInput = { ...filters, limit: pagination.pageSize, page: pagination.page };
    await queryClient.prefetchQuery(publicQueryOptions.signals(listInput, serverCatalogListOptions));
    const detail = (
        <HydrationBoundary state={dehydrate(queryClient)}>
            <SignalSetDetail
                setId={setId}
                filters={filters}
                pagination={pagination}
                canAddToSet={identity === 'human'}
            />
        </HydrationBoundary>
    );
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
