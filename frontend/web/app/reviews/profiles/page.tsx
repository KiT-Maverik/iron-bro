import type { Metadata } from 'next';
import Link from 'next/link';
import { ButtonLink } from '../../_components/ButtonLink';
import { EmptyState } from '../../_components/EmptyState';
import { PageControls } from '../../_components/PageControls';
import { ReviewProfileForm } from './ReviewProfileForm';
import { redirect } from 'next/navigation';
import { WebAccess_Output_Schema, SearchReviewProfileSignals_Output_Schema, ReviewProfileSetOptions_Output_Schema } from '@iron-bro/contracts/api';
import { GetReviewProfiles_Output_Schema } from '@iron-bro/contracts/mcp';
import { ReviewShell } from '../_components/ReviewShell';
import { reviewWebFetch, parseReviewWebResponse } from '../_lib/api';
import styles from '../reviews.module.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Review Profiles — Iron Bro', robots: { index: false, follow: false } };

export default async function ProfilesPage({
    searchParams,
}: {
    searchParams: Promise<{ profileId?: string; error?: string }>;
}) {
    const { profileId, error } = await searchParams;
    const params = profileId ? `?profileId=${encodeURIComponent(profileId)}` : '';
    const [response, me] = await Promise.all([
        reviewWebFetch(`/api/web/profiles${params}`),
        reviewWebFetch('/api/web/access'),
    ]);
    if (response.status === 401) redirect('/?openLoginModal=true');
    if (!response.ok)
        return (
            <ReviewShell>
                <p role="alert" className={styles.error}>
                    Could not load profiles. Check the selected profile ID.
                </p>
            </ReviewShell>
        );
    const { profiles } = await parseReviewWebResponse(response, GetReviewProfiles_Output_Schema);
    const access = me.ok ? await parseReviewWebResponse(me, WebAccess_Output_Schema) : null;
    const canEdit = access?.capabilities['review-profile:write'] === true;
    const canPreview = access?.capabilities['signals:use-saved-profile'] === true;
    const selected = profileId ? profiles[0] : undefined;
    let setOptions: import('@iron-bro/contracts/api').ReviewProfileSetOption[] = [];
    let setOptionsAvailable = false;
    if (selected && canEdit) {
        try {
            const result = await reviewWebFetch('/api/web/profile-set-options');
            if (result.ok) {
                setOptions = (await parseReviewWebResponse(result, ReviewProfileSetOptions_Output_Schema)).sets;
                setOptionsAvailable = true;
            }
        } catch {
            // Keep existing selected IDs in hidden fields; do not discard memberships.
        }
    }
    // Read-only HTTP index: a profile preview never issues a delivery or consumes a Free slot.
    const previewResponse =
        selected && canPreview
            ? await reviewWebFetch('/api/web/signals/search', {
                  method: 'POST',
                  headers: { 'content-type': 'application/json' },
                  body: JSON.stringify({ reviewProfileId: selected.id }),
              })
            : null;
    const preview = previewResponse?.ok
        ? await parseReviewWebResponse(previewResponse, SearchReviewProfileSignals_Output_Schema)
        : null;
    return (
        <ReviewShell>
            {error && (
                <p role="alert" className={styles.error}>
                    Could not save profile. Check field values, ownership, revision and current contribution access.
                </p>
            )}
            <PageControls right={<ButtonLink href="/reviews/profiles/create" size="sm">Create</ButtonLink>} />
            {profiles.length === 0 ? (
                <EmptyState
                    message="No review profiles saved yet."
                    description={
                        <>
                            Create a review profile to save your usual filters, technology context and sampling defaults.
                            <br />
                            So you don&apos;t have to enter them for every new review.
                        </>
                    }
                />
            ) : (
                <div className={styles.grid}>
                    {profiles.map((p) => (
                        <Link href={`/reviews/profiles?profileId=${p.id}`} className={styles.item} key={p.id}>
                            <strong>{p.name}</strong>
                            <span>{p.description ?? 'No description'}</span>
                            <small>
                                Revision {p.revision} · {new Date(p.updatedAt).toLocaleDateString('en-GB')}
                            </small>
                        </Link>
                    ))}
                </div>
            )}
            {profileId && (
                <p>
                    <Link href="/reviews/profiles">Show all profiles</Link>
                </p>
            )}
            {selected && canPreview && (
                <section className={styles.panel}>
                    <h2>Profile signal index preview</h2>
                    <p className={styles.hint}>
                        Read-only preview of the first matching signals. It does not create a review, issue checks, or
                        increase delivery counts.
                    </p>
                    {preview ? (
                        <>
                            <p>{preview.signals.length} signals shown on this page.</p>
                            <ul>
                                {preview.signals.map((signal) => (
                                    <li key={signal.id}>
                                        <strong>{signal.name}</strong> — {signal.summary}
                                    </li>
                                ))}
                            </ul>
                            {preview.nextCursor && (
                                <p className={styles.hint}>
                                    More matches exist; use the authenticated HTTP index for next-page queries.
                                </p>
                            )}
                        </>
                    ) : (
                        <p className={styles.hint}>
                            No preview available. The saved profile may need a category, area, set or technology filter.
                        </p>
                    )}
                </section>
            )}
            {selected && <ReviewProfileForm selected={selected} canEdit={canEdit}
                setOptions={setOptions} setOptionsAvailable={setOptionsAvailable} />}
            {selected && canEdit && !setOptionsAvailable && (
                <p role="alert" className={styles.error}>Signal Sets are temporarily unavailable. Other fields remain editable; existing set memberships will be preserved.</p>
            )}
        </ReviewShell>
    );
}
