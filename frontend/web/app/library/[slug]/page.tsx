import type { Metadata } from 'next';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { createApiQueryClient } from '@iron-bro/api-hooks/query-client';
import { publicQueryOptions } from '@iron-bro/api-hooks/query-options';
import { SiteFooter, SiteHeader } from '../../_components/SiteChrome';
import { BookDetail } from '../BookDetail';
import { browserMocksEnabled, loadBook, loadSet, serverCatalogOptions } from '../../../seo/serverCatalog';
import { getSiteOrigin } from '../../../seo/siteOrigin';
import siteStyles from '../../page.module.css';
import styles from '../library.module.css';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    if (browserMocksEnabled) return { title: `Book: ${slug} — Iron Bro` };
    const book = await loadBook(slug);
    const path = `/library/${encodeURIComponent(book.slug)}`;
    const description = book.description.slice(0, 160);
    return {
        title: `${book.title} — Iron Bro Library`,
        description,
        ...(getSiteOrigin() ? { alternates: { canonical: path }, openGraph: { title: book.title, description, url: path } } : {}),
    };
}

export default async function BookPage({ params }: Props) {
    const { slug } = await params;
    let detail = <BookDetail slug={slug} />;
    if (!browserMocksEnabled) {
        const queryClient = createApiQueryClient();
        const book = await queryClient.fetchQuery({
            ...publicQueryOptions.book(slug),
            queryFn: () => loadBook(slug),
            retry: false,
        });
        await Promise.all([
            queryClient.prefetchQuery({
                ...publicQueryOptions.set(book.signalSetId, serverCatalogOptions),
                queryFn: () => loadSet(book.signalSetId),
            }),
            queryClient.prefetchQuery(publicQueryOptions.setAnalytics(book.signalSetId, serverCatalogOptions)),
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
