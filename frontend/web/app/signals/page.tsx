import type { Metadata } from 'next';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { createApiQueryClient } from '@iron-bro/api-hooks/query-client';
import { publicQueryOptions } from '@iron-bro/api-hooks/query-options';
import { SiteFooter, SiteHeader } from '../_components/SiteChrome';
import { signalsPageContent } from '../../content/signals.content';
import { browserMocksEnabled, serverCatalogOptions } from '../../seo/serverCatalog';
import { getSiteOrigin } from '../../seo/siteOrigin';
import { SignalCatalog } from './_components/SignalCatalog';
import { CATALOG_PAGE_SIZE } from './_utils/catalog';
import { signalCategories, validCategory, validArea } from './_utils/categories';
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
    searchParams: Promise<{ category?: string | string[]; area?: string | string[]; setId?: string | string[] }>;
};

export default async function SignalsPage({ searchParams }: PageProps) {
    const params = await searchParams;
    const setId = typeof params.setId === 'string' && params.setId.trim() ? params.setId.trim() : undefined;
    const area = validArea(params.area) ?? undefined;
    const category = validCategory(params.category) ?? (setId || area ? undefined : 'architecture');

    let catalog = (
        <SignalCatalog
            key={`${category ?? ''}:${area ?? ''}:${setId ?? ''}`}
            category={category}
            area={area}
            setId={setId}
            categories={signalCategories}
        />
    );
    if (!browserMocksEnabled) {
        const queryClient = createApiQueryClient();
        const listInput = {
            ...(category ? { category } : {}),
            ...(area ? { area } : {}),
            ...(setId ? { setId } : {}),
            limit: CATALOG_PAGE_SIZE,
        };
        await queryClient.fetchQuery({ ...publicQueryOptions.signals(listInput, serverCatalogOptions), retry: false });
        if (setId) await queryClient.prefetchQuery(publicQueryOptions.sets(serverCatalogOptions));
        catalog = <HydrationBoundary state={dehydrate(queryClient)}>{catalog}</HydrationBoundary>;
    }

    return (
        <div className={siteStyles.site}>
            <SiteHeader />
            <main className={styles.main}>
                <div className={siteStyles.container}>
                    <header className={styles.intro}>
                        <span className={styles.eyebrow}>{signalsPageContent.catalog.eyebrow}</span>
                        <h1>{signalsPageContent.catalog.title.primary}{' '}<span>{signalsPageContent.catalog.title.accent}</span></h1>
                        <p>{signalsPageContent.catalog.intro}</p>
                    </header>
                    {catalog}
                </div>
            </main>
            <SiteFooter />
        </div>
    );
}
