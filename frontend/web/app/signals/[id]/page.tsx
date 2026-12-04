import type { Metadata } from 'next';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { createApiQueryClient } from '@iron-bro/api-hooks/query-client';
import { publicQueryOptions } from '@iron-bro/api-hooks/query-options';
import { SiteFooter, SiteHeader } from '../../_components/SiteChrome';
import { signalsPageContent } from '../../../content/signals.content';
import { browserMocksEnabled, loadSignal } from '../../../seo/serverCatalog';
import { getSiteOrigin } from '../../../seo/siteOrigin';
import { SignalDetail } from '../_components/SignalDetail';
import { validCategory, validArea } from '../_utils/categories';
import { resolveCatalogFilters, resolveCatalogPagination, catalogSearchQuery } from '../_utils/catalog';
import siteStyles from '../../page.module.css';
import styles from '../signals.module.css';

type PageProps = {
    params: Promise<{ id: string }>;
    searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Pick<PageProps, 'params'>): Promise<Metadata> {
    const { id } = await params;
    const signal = browserMocksEnabled ? null : await loadSignal(id);
    const title = signal ? `${signal.name} — Iron Bro Signals` : `Signal ${id} — Iron Bro`;
    const description = (signal?.summary ?? signalsPageContent.detail.seo.description).slice(0, 160);
    const path = `/signals/${encodeURIComponent(id)}`;
    return {
        title,
        description,
        ...(getSiteOrigin() ? { alternates: { canonical: path }, openGraph: { title, description, url: path } } : {}),
    };
}

export default async function SignalPage({ params, searchParams }: PageProps) {
    const [{ id }, query] = await Promise.all([params, searchParams]);
    const backQuery = Object.keys(query).length
        ? catalogSearchQuery(resolveCatalogFilters(query), query.category === 'all', resolveCatalogPagination(query))
        : undefined;
    let detail = (
        <SignalDetail
            signalId={id}
            backQuery={backQuery}
            category={validCategory(query.category)}
            area={validArea(query.area)}
            setId={typeof query.setId === 'string' ? query.setId : undefined}
        />
    );
    if (!browserMocksEnabled) {
        const queryClient = createApiQueryClient();
        await queryClient.fetchQuery({
            ...publicQueryOptions.signal(id),
            queryFn: () => loadSignal(id),
            retry: false,
        });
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
