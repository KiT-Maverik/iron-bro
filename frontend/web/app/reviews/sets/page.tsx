import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import {
    ListOwnedSignalSets_Output_Schema,
    PaginationPageSize_Schema,
    PaginationPage_Schema,
    WebAccess_Output_Schema,
} from '@iron-bro/contracts/api';
import type { PaginationPageSize } from '@iron-bro/contracts/api';
import { ReviewShell } from '../_components/ReviewShell';
import { reviewWebFetch, parseReviewWebResponse } from '../_lib/api';
import { PrivateSetsEditor } from './PrivateSetsEditor';
import styles from '../reviews.module.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Signal Sets — Iron Bro', robots: { index: false, follow: false } };

export default async function PrivateSetsPage({
    searchParams,
}: {
    searchParams: Promise<{ setId?: string; error?: string; page?: string; pageSize?: string }>;
}) {
    const { setId, error, page: rawPage, pageSize: rawPageSize } = await searchParams;
    const pageSize = PaginationPageSize_Schema.parse(rawPageSize) as PaginationPageSize;
    const parsedPage = PaginationPage_Schema.safeParse(rawPage);
    const page = parsedPage.success ? parsedPage.data : 1;
    const [response, me, detailResponse] = await Promise.all([
        reviewWebFetch(`/api/web/owned-sets?limit=${pageSize}&page=${page}`),
        reviewWebFetch('/api/web/access'),
        setId ? reviewWebFetch(`/api/web/owned-sets?setId=${encodeURIComponent(setId)}`) : Promise.resolve(null),
    ]);
    if (response.status === 401) redirect('/?openLoginModal=true');
    if (!response.ok)
        return (
            <ReviewShell>
                <p role="alert" className={styles.error}>
                    Could not load your signal sets.
                </p>
            </ReviewShell>
        );
    const { sets, totalCount } = await parseReviewWebResponse(response, ListOwnedSignalSets_Output_Schema);
    const totalPages = Math.ceil(totalCount / pageSize);
    if (totalCount && page > totalPages) redirect(`/reviews/sets?page=${totalPages}&pageSize=${pageSize}`);
    const access = me.ok ? await parseReviewWebResponse(me, WebAccess_Output_Schema) : null;
    const details = detailResponse?.ok
        ? await parseReviewWebResponse(detailResponse, ListOwnedSignalSets_Output_Schema)
        : null;

    return (
        <ReviewShell>
            <PrivateSetsEditor
                sets={sets}
                selected={details?.sets[0]}
                totalCount={totalCount}
                currentPage={page}
                pageSize={pageSize}
                canEditPrivate={access?.capabilities['private-set:write'] === true}
                error={error || (setId && !details ? 'not-found' : undefined)}
            />
        </ReviewShell>
    );
}
