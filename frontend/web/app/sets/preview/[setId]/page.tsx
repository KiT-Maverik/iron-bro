import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { z } from 'zod';
import {
    ListOwnedSignalSets_Output_Schema,
    OwnedSignalSetSignals_Output_Schema,
    PaginationPageSize_Schema,
    PaginationPage_Schema,
} from '@iron-bro/contracts/api';
import { SiteHeader, SiteFooter } from '../../../_components/SiteChrome';
import { PageHeader } from '../../../_components/PageHeader';
import { getNavigationIdentity } from '../../../_components/navigationSession.server';
import { parseReviewWebResponse, reviewWebFetch } from '../../../reviews/_lib/api';
import { OwnedSetSignals } from '../../../reviews/sets/[setId]/OwnedSetSignals';
import { buildSignalSetReviewPrompt } from '../../../../content/signalSetPrompt';
import siteStyles from '../../../page.module.css';
import styles from '../../../signals/signals.module.css';
import detailStyles from '../../setDetails.module.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
    title: 'Signal Set preview — Iron Bro',
    robots: { index: false, follow: false },
};

export default async function OwnedSetPreviewPage({
    params,
    searchParams,
}: {
    params: Promise<{ setId: string }>;
    searchParams: Promise<{ page?: string; pageSize?: string }>;
}) {
    const [{ setId }, query, identity] = await Promise.all([params, searchParams, getNavigationIdentity()]);
    if (identity !== 'human' || !z.uuid().safeParse(setId).success) notFound();

    const size = PaginationPageSize_Schema.parse(query.pageSize);
    const parsedPage = PaginationPage_Schema.safeParse(query.page);
    const page = parsedPage.success ? parsedPage.data : 1;
    const basePath = `/sets/preview/${encodeURIComponent(setId)}`;
    const setResponse = await reviewWebFetch(`/api/web/owned-sets?setId=${encodeURIComponent(setId)}`);
    if (!setResponse.ok) notFound();
    const { sets } = await parseReviewWebResponse(setResponse, ListOwnedSignalSets_Output_Schema);
    const set = sets[0];
    if (!set || set.id !== setId) notFound();
    if (set.visibility === 'public' && set.slug) redirect(`/sets/${encodeURIComponent(set.slug)}`);

    const response = await reviewWebFetch(`/api/web/owned-sets/${encodeURIComponent(setId)}/signals?limit=${size}&page=${page}`);
    if (!response.ok) notFound();
    const { signals, totalCount } = await parseReviewWebResponse(response, OwnedSignalSetSignals_Output_Schema);
    const totalPages = Math.ceil(totalCount / size);
    if (page > Math.max(1, totalPages)) redirect(`${basePath}?page=${Math.max(1, totalPages)}&pageSize=${size}`);

    return (
        <div className={siteStyles.site}>
            <SiteHeader />
            <main className={styles.main}>
                <div className={siteStyles.container}>
                    <article className={detailStyles.page}>
                        <PageHeader
                            className={detailStyles.header}
                            title={set.name}
                            eyebrow="Private · Owner preview"
                            description={set.description ?? 'A reusable collection of engineering signals.'}
                            showPrompt
                            promptText={buildSignalSetReviewPrompt({ id: set.id, name: set.name })}
                        />
                        <div className={detailStyles.tabContent}>
                            <OwnedSetSignals
                                setId={set.id}
                                name={set.name}
                                signals={signals}
                                totalCount={totalCount}
                                page={page}
                                pageSize={size}
                                canAddToSet
                                basePath={basePath}
                            />
                        </div>
                    </article>
                </div>
            </main>
            <SiteFooter />
        </div>
    );
}
