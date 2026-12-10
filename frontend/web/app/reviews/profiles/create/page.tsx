import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { WebAccess_Output_Schema, ReviewProfileSetOptions_Output_Schema } from '@iron-bro/contracts/api';
import { ReviewShell } from '../../_components/ReviewShell';
import { reviewWebFetch, parseReviewWebResponse } from '../../_lib/api';
import { CreateReviewProfileEditor } from './CreateReviewProfileEditor';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Create Review Profile — Iron Bro', robots: { index: false, follow: false } };

/** Creation has a dedicated route; access capabilities still come from the server. */
export default async function CreateReviewProfilePage({
    searchParams,
}: {
    searchParams: Promise<{ error?: string }>;
}) {
    const { error } = await searchParams;
    const response = await reviewWebFetch('/api/web/access');
    if (response.status === 401) redirect('/?openLoginModal=true');
    const access = response.ok ? await parseReviewWebResponse(response, WebAccess_Output_Schema) : null;
    const canEdit = access?.capabilities['review-profile:write'] === true;
    const setsResponse = canEdit ? await reviewWebFetch('/api/web/profile-set-options') : null;
    const setOptions = setsResponse?.ok
        ? (await parseReviewWebResponse(setsResponse, ReviewProfileSetOptions_Output_Schema)).sets
        : [];
    return (
        <ReviewShell>
            {canEdit && !setsResponse?.ok && (
                <p role="alert">Could not load Signal Sets. Reload before creating a profile.</p>
            )}
            <CreateReviewProfileEditor canEdit={canEdit && Boolean(setsResponse?.ok)}
                saveError={Boolean(error)} setOptions={setOptions} />
        </ReviewShell>
    );
}
