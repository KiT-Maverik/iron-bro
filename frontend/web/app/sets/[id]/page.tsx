import type { Metadata } from 'next';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { createApiQueryClient } from '@iron-bro/api-hooks/query-client';
import { publicQueryOptions } from '@iron-bro/api-hooks/query-options';
import { SiteFooter, SiteHeader } from '../../_components/SiteChrome';
import { SignalSetDetail } from '../SignalSetDetail';
import { browserMocksEnabled, loadSet, serverCatalogOptions } from '../../../seo/serverCatalog';
import { getSiteOrigin } from '../../../seo/siteOrigin';
import siteStyles from '../../page.module.css';
import styles from '../../signals/signals.module.css';

type Props = { params: Promise<{ id: string }> };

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

export default async function SetDetailsPage({ params }: Props) {
    const { id } = await params;
    let detail = <SignalSetDetail setId={id} />;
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
