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
    let setOptions: import('@iron-bro/contracts/api').ReviewProfileSetOption[] = [];
    let setOptionsAvailable = false;
    if (canEdit) {
        try {
            const result = await reviewWebFetch('/api/web/profile-set-options');
            if (result.ok) {
                setOptions = (await parseReviewWebResponse(result, ReviewProfileSetOptions_Output_Schema)).sets;
                setOptionsAvailable = true;
            }
        } catch {
            // An optional directory outage must not block category-only profile creation.
        }
    }
    return (
        <ReviewShell>
            {canEdit && !setOptionsAvailable && (
                <p role="alert">Signal Sets are temporarily unavailable. You can still create a profile using other filters.</p>
            )}
            <CreateReviewProfileEditor canEdit={canEdit}
                saveError={Boolean(error)} setOptions={setOptions} setOptionsAvailable={setOptionsAvailable} />
        </ReviewShell>
    );
}
