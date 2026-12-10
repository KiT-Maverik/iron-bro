import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { signalConstraints } from '@iron-bro/db/safe';
import { WebAccess_Output_Schema, SearchReviewProfileSignals_Output_Schema } from '@iron-bro/contracts/api';
import { GetReviewProfiles_Output_Schema } from '@iron-bro/contracts/mcp';
import { ReviewShell } from '../_components/ReviewShell';
import { reviewWebFetch, parseReviewWebResponse } from '../_lib/api';
import { saveReviewProfile } from '../actions';
import styles from '../reviews.module.css';
import { Button } from '../../_components/Button';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Review Profiles — Iron Bro', robots: { index: false, follow: false } };
const facets = ['languages', 'frameworks', 'runtimes', 'ecosystems', 'tools', 'agentEnvironments'] as const;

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
            <ReviewShell title="Review Profiles">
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
    const config = selected?.config;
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
    const arrayText = (v: string[] | 'withheld' | undefined) => (typeof v === 'string' ? v : (v ?? []).join(', '));
    return (
        <ReviewShell title="Review Profiles" subtitle="Reusable private defaults for signal selection.">
            {error && (
                <p role="alert" className={styles.error}>
                    Could not save profile. Check field values, ownership, revision and current contribution access.
                </p>
            )}
            <section className={styles.panel}>
                <h2>Saved profiles</h2>
                {!profileId && profiles.length === 0 && <p>No Review Profiles saved yet.</p>}
                <div className={styles.grid}>
                    {(profileId ? profiles : profiles).map((p) => (
                        <Link href={`/reviews/profiles?profileId=${p.id}`} className={styles.item} key={p.id}>
                            <strong>{p.name}</strong>
                            <span>{p.description ?? 'No description'}</span>
                            <small>
                                Revision {p.revision} · {new Date(p.updatedAt).toLocaleDateString('en-GB')}
                            </small>
                        </Link>
                    ))}
                </div>
                {profileId && (
                    <p>
                        <Link href="/reviews/profiles">Show all profiles / create new</Link>
                    </p>
                )}
            </section>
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
            <section className={styles.panel}>
                <h2>{selected ? 'Edit Review Profile' : 'Create a Review Profile'}</h2>
                <p className={styles.hint}>
                    Each field is optional except the profile name. Explicit scalar request values replace these
                    defaults, while array values XOR-toggle stored values. To keep a stored array entry, omit it from
                    the inline request.
                </p>
                {!canEdit ? (
                    <p className={styles.warning}>
                        Editing Review Profiles requires The High Ground. Saved profiles remain readable during the
                        24-hour Ainakin Slopwalker restriction.
                    </p>
                ) : (
                    <form action={saveReviewProfile} className={styles.form}>
                        {selected && (
                            <>
                                <input type="hidden" name="profileId" value={selected.id} />
                                <input type="hidden" name="revision" value={selected.revision} />
                            </>
                        )}
                        <label className={styles.field}>
                            Profile name
                            <input name="name" required maxLength={120} defaultValue={selected?.name ?? ''} />
                        </label>
                        <label className={styles.field}>
                            Description
                            <textarea name="description" maxLength={500} defaultValue={selected?.description ?? ''} />
                        </label>
                        <label className={styles.field}>
                            Problem category
                            <select name="category" defaultValue={config?.category ?? ''}>
                                <option value="">Inherit request choice / any</option>
                                {signalConstraints.category.enum.map((cat) => (
                                    <option key={cat} value={cat}>
                                        {cat}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label className={styles.field}>
                            Review area
                            <select name="area" defaultValue={config?.area ?? ''}>
                                <option value="">Any area</option>
                                {signalConstraints.areas.items.enum.map((area) => (
                                    <option key={area} value={area}>
                                        {area}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label className={styles.field}>
                            Set ID (curated or owned private)
                            <input name="setId" maxLength={128} defaultValue={config?.setId ?? ''} />
                        </label>
                        <label className={styles.field}>
                            Architecture styles (comma-separated)
                            <input name="architectureStyles" defaultValue={arrayText(config?.architectureStyles)} />
                        </label>
                        <fieldset className={styles.fieldset}>
                            <legend>Technology context — independent facets</legend>
                            <p className={styles.hint}>
                                Comma-separated values or exactly <code>withheld</code>. Empty facet means no saved
                                default.
                            </p>
                            {facets.map((key) => (
                                <label className={styles.field} key={key}>
                                    {key}
                                    <input name={key} defaultValue={arrayText(config?.projectContext?.[key])} />
                                </label>
                            ))}
                        </fieldset>
                        <label className={styles.field}>
                            Default sampling strategy
                            <select name="defaultMode" defaultValue={config?.defaultMode ?? ''}>
                                <option value="">Unspecified</option>
                                {['random', 'balanced', 'unexplored', 'regression'].map((mode) => (
                                    <option value={mode} key={mode}>
                                        {mode}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label className={styles.field}>
                            Default batch size (1–10)
                            <input
                                name="defaultSize"
                                type="number"
                                min={1}
                                max={10}
                                defaultValue={config?.defaultSize ?? ''}
                            />
                        </label>
                        <Button type="submit" >
                            {selected ? 'Save revision' : 'Create profile'}
                        </Button>
                    </form>
                )}
            </section>
        </ReviewShell>
    );
}
