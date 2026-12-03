import type { Metadata } from 'next';
import { connection } from 'next/server';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { createApiQueryClient } from '@iron-bro/api-hooks/query-client';
import { publicQueryOptions } from '@iron-bro/api-hooks/query-options';
import { SiteFooter, SiteHeader } from '../_components/SiteChrome';
import { getSiteOrigin } from '../../seo/siteOrigin';
import { browserMocksEnabled, serverCatalogOptions } from '../../seo/serverCatalog';
import { BookLibrary } from './BookLibrary';
import siteStyles from '../page.module.css';
import styles from './library.module.css';

export const metadata: Metadata = {
    title: 'Engineering Library — Iron Bro',
    description: 'Books behind Iron Bro engineering review signals and their curated sets.',
    ...(getSiteOrigin() ? { alternates: { canonical: '/library' } } : {}),
};

export default async function LibraryPage() {
    // Exclude API-backed catalog from build-time prerendering; public GETs still have a 5-minute data cache.
    await connection();
    let library = <BookLibrary />;
    if (!browserMocksEnabled) {
        const queryClient = createApiQueryClient();
        await queryClient.fetchQuery({ ...publicQueryOptions.books(serverCatalogOptions), retry: false });
        library = <HydrationBoundary state={dehydrate(queryClient)}>{library}</HydrationBoundary>;
    }
    return (
        <div className={siteStyles.site}>
            <SiteHeader />
            <main className={styles.main}>
                <div className={siteStyles.container}>
                    <header className={styles.intro}>
                        <span className={styles.eyebrow}>ENGINEERING INTELLIGENCE / LIBRARY</span>
                        <h1>Engineering <span>Library.</span></h1>
                        <p>Explore the books that inform the signal catalog, with their own curated code-review sets.</p>
                    </header>
                    {library}
                </div>
            </main>
            <SiteFooter />
        </div>
    );
}
