import type { Metadata } from 'next';
import { Button } from '../../../_components/Button';
import { ButtonLink } from '../../../_components/ButtonLink';
import { PageControls } from '../../../_components/PageControls';
import { redirect } from 'next/navigation';
import { WebAccess_Output_Schema } from '@iron-bro/contracts/api';
import { ReviewShell } from '../../_components/ReviewShell';
import { reviewWebFetch, parseReviewWebResponse } from '../../_lib/api';
import { ReviewProfileForm } from '../ReviewProfileForm';
import { ReviewProfilesHowTo } from '../ReviewProfilesHowTo';
import styles from '../../reviews.module.css';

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
    return (
        <ReviewShell>
            <PageControls
                right={
                    <>
                        <ButtonLink href="/reviews/profiles" size="sm" variant="secondary">
                            Back
                        </ButtonLink>
                        <ReviewProfilesHowTo />
                        {canEdit && (
                            <Button type="submit" form="create-review-profile-form" size="sm">
                                Create profile
                            </Button>
                        )}
                    </>
                }
            />
            {error && (
                <p role="alert" className={styles.error}>
                    Could not save profile. Check field values and your current contribution access.
                </p>
            )}
            <ReviewProfileForm canEdit={canEdit} />
        </ReviewShell>
    );
}
