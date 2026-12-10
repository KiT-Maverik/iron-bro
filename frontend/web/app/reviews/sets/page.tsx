import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { ReviewShell } from '../_components/ReviewShell';
import { WebAccess_Output_Schema } from '@iron-bro/contracts/api';
import { GetPrivateSets_Output_Schema } from '@iron-bro/contracts/mcp';
import { reviewWebFetch, parseReviewWebResponse } from '../_lib/api';
import { PrivateSetsEditor } from './PrivateSetsEditor';
import styles from '../reviews.module.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Signal Sets — Iron Bro', robots: { index: false, follow: false } };

export default async function PrivateSetsPage({
    searchParams,
}: {
    searchParams: Promise<{ setId?: string; error?: string }>;
}) {
    const { setId, error } = await searchParams;
    const [response, me] = await Promise.all([
        reviewWebFetch('/api/web/private-sets'),
        reviewWebFetch('/api/web/access'),
    ]);
    if (response.status === 401) redirect('/?openLoginModal=true');
    if (!response.ok)
        return (
            <ReviewShell>
                <p role="alert" className={styles.error}>
                    Could not load private signal sets.
                </p>
            </ReviewShell>
        );
    const { sets } = await parseReviewWebResponse(response, GetPrivateSets_Output_Schema);
    const access = me.ok ? await parseReviewWebResponse(me, WebAccess_Output_Schema) : null;
    const canEdit = access?.capabilities['private-set:write'] === true;
    const selected = setId ? sets.find((set) => set.id === setId) : undefined;
    const detailResponse = selected
        ? await reviewWebFetch(`/api/web/private-sets?setId=${encodeURIComponent(selected.id)}`)
        : null;
    const details = detailResponse?.ok
        ? await parseReviewWebResponse(detailResponse, GetPrivateSets_Output_Schema)
        : null;

    return (
        <ReviewShell>
            <PrivateSetsEditor
                sets={sets}
                selected={details?.sets[0] ?? selected}
                canEdit={canEdit}
                error={error || (setId && !selected ? 'not-found' : undefined)}
            />
        </ReviewShell>
    );
}
