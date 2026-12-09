import type { Metadata } from 'next';
import { permanentRedirect } from 'next/navigation';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { createApiQueryClient } from '@iron-bro/api-hooks/query-client';
import { publicQueryOptions } from '@iron-bro/api-hooks/query-options';
import { SiteFooter, SiteHeader } from '../../_components/SiteChrome';
import { signalsPageContent } from '../../../content/signals.content';
import { browserMocksEnabled, loadSignal } from '../../../seo/serverCatalog';
import { getSiteOrigin } from '../../../seo/siteOrigin';
import { SignalDetail } from '../_components/SignalDetail';
import { getInitialSignalDiscussion } from '../_components/initialDiscussion.server';
import { createDiscussionDemo } from '../_components/discussionDemo';
import { resolveCatalogFilters, resolveCatalogPagination, catalogSearchQuery } from '../_utils/catalog';
import siteStyles from '../../page.module.css';
import styles from '../signals.module.css';

type PageProps = {
    params: Promise<{ slug: string }>;
    searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { slug } = await params;
    const signal = browserMocksEnabled ? null : await loadSignal(slug);
    const title = signal ? `${signal.name} — Iron Bro Signals` : signalsPageContent.detail.seo.title;
    const description = (signal?.summary ?? signalsPageContent.detail.seo.description).slice(0, 160);
    const path = '/signals/' + encodeURIComponent(signal?.slug ?? slug);
    return {
        title,
        description,
        ...(getSiteOrigin() ? { alternates: { canonical: path }, openGraph: { title, description, url: path } } : {}),
    };
}

export default async function SignalPage({ params, searchParams }: PageProps) {
    const [{ slug }, query] = await Promise.all([params, searchParams]);
    const backQuery = Object.keys(query).length
        ? catalogSearchQuery(resolveCatalogFilters(query), query.category === 'all', resolveCatalogPagination(query))
        : undefined;
    // The preview is explicit and development-only; never serve fake comments in production.
    const discussionDemo = process.env.NODE_ENV === 'development' && query.discussionDemo === '1';
    let detail = <SignalDetail signalSlug={slug} backQuery={backQuery} discussionDemo={discussionDemo} />;

    if (!browserMocksEnabled) {
        const queryClient = createApiQueryClient();
        const signal = await queryClient.fetchQuery({
            ...publicQueryOptions.signal(slug),
            queryFn: () => loadSignal(slug),
            retry: false,
        });
        // Old UUID links remain valid, but are consolidated under one indexed slug URL.
        if (slug !== signal.slug)
            permanentRedirect('/signals/' + encodeURIComponent(signal.slug) + (backQuery ? '?' + backQuery : ''));
        const initialDiscussion = discussionDemo
            ? createDiscussionDemo(signal.id)
            : await getInitialSignalDiscussion(signal.id);
        detail = (
            <HydrationBoundary state={dehydrate(queryClient)}>
                <SignalDetail
                    signalSlug={slug}
                    backQuery={backQuery}
                    initialDiscussion={initialDiscussion}
                    discussionDemo={discussionDemo}
                />
            </HydrationBoundary>
        );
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
