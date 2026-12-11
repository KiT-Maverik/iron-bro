import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import {
    ListOwnedSignalSets_Output_Schema,
    OwnedSignalSetSignals_Output_Schema,
    PaginationPageSize_Schema,
    PaginationPage_Schema,
    WebAccess_Output_Schema,
} from '@iron-bro/contracts/api';
import type { PaginationPageSize } from '@iron-bro/contracts/api';
import { getNavigationIdentity } from '../../../_components/navigationSession.server';
import { ReviewShell } from '../../_components/ReviewShell';
import { parseReviewWebResponse, reviewWebFetch } from '../../_lib/api';
import { OwnedSetSignals } from './OwnedSetSignals';
import { OwnedSetEditor } from './OwnedSetEditor';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'My Signal Set — Iron Bro', robots: { index: false, follow: false } };

export default async function OwnedSignalSetPage({
    params,
    searchParams,
}: {
    params: Promise<{ setId: string }>;
    searchParams: Promise<{ page?: string; pageSize?: string }>;
}) {
    const [{ setId }, query, identity] = await Promise.all([params, searchParams, getNavigationIdentity()]);
    const size = PaginationPageSize_Schema.parse(query.pageSize) as PaginationPageSize;
    const parsedPage = PaginationPage_Schema.safeParse(query.page);
    const page = parsedPage.success ? parsedPage.data : 1;
    const [setResponse, signalsResponse, accessResponse] = await Promise.all([
        reviewWebFetch(`/api/web/owned-sets?setId=${encodeURIComponent(setId)}`),
        reviewWebFetch(`/api/web/owned-sets/${encodeURIComponent(setId)}/signals?limit=${size}&page=${page}`),
        reviewWebFetch('/api/web/access'),
    ]);
    if (setResponse.status === 401) redirect('/?openLoginModal=true');
    if (!setResponse.ok || !signalsResponse.ok) notFound();
    const { sets } = await parseReviewWebResponse(setResponse, ListOwnedSignalSets_Output_Schema);
    const set = sets[0];
    if (!set) notFound();
    const { signals, totalCount } = await parseReviewWebResponse(signalsResponse, OwnedSignalSetSignals_Output_Schema);
    const totalPages = Math.ceil(totalCount / size);
    if (totalCount && page > totalPages)
        redirect(`/reviews/sets/${encodeURIComponent(setId)}?page=${totalPages}&pageSize=${size}`);
    const access = accessResponse.ok ? await parseReviewWebResponse(accessResponse, WebAccess_Output_Schema) : null;
    const canEditPrivate = access?.capabilities['private-set:write'] === true;
    return (
        <ReviewShell>
            <OwnedSetEditor key={`${set.id}:${set.revision}`} set={set} canEditPrivate={canEditPrivate} />
            <OwnedSetSignals
                setId={set.id}
                name={set.name}
                signals={signals}
                totalCount={totalCount}
                page={page}
                pageSize={size}
                canAddToSet={identity === 'human'}
            />
        </ReviewShell>
    );
}
