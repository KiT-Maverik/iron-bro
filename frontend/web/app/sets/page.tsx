import type { Metadata } from 'next';
import { connection } from 'next/server';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { createApiQueryClient } from '@iron-bro/api-hooks/query-client';
import { publicQueryOptions } from '@iron-bro/api-hooks/query-options';
import { SiteFooter, SiteHeader } from '../_components/SiteChrome';
import { PageHeader } from '../_components/PageHeader';
import { browserMocksEnabled, serverCatalogOptions } from '../../seo/serverCatalog';
import { getSiteOrigin } from '../../seo/siteOrigin';
import { SignalSetsList } from './SignalSetsList';
import siteStyles from '../page.module.css';
import styles from '../signals/signals.module.css';

export const metadata: Metadata = {
    title: 'Signal sets — Iron Bro',
    description: 'Explore curated cross-category collections of code review signals.',
    ...(getSiteOrigin() ? { alternates: { canonical: '/sets' } } : {}),
};

export default async function SetsPage() {
    // Exclude API-backed catalog from build-time prerendering; public GETs still have a 5-minute data cache.
    await connection();
    let listing = <SignalSetsList />;
    if (!browserMocksEnabled) {
        const queryClient = createApiQueryClient();
        await queryClient.fetchQuery({ ...publicQueryOptions.sets(serverCatalogOptions), retry: false });
        listing = <HydrationBoundary state={dehydrate(queryClient)}>{listing}</HydrationBoundary>;
    }
    return (
        <div className={siteStyles.site}>
            <SiteHeader />
            <main className={styles.main}>
                <div className={siteStyles.container}>
                    <PageHeader
                        className={styles.intro}
                        eyebrow="ENGINEERING INTELLIGENCE / SIGNAL SETS"
                        title={
                            <>
                                Curated <span>signal sets.</span>
                            </>
                        }
                        description="Browse themed selections from the catalog—books, refactoring techniques, design patterns or industry research. Sets span multiple engineering domains."
                    />
                    {listing}
                </div>
            </main>
            <SiteFooter />
        </div>
    );
}
