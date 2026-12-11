import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ReviewShell } from '../_components/ReviewShell';
import { WebAccess_Output_Schema } from '@iron-bro/contracts/api';
import { GetPrivateSets_Output_Schema } from '@iron-bro/contracts/mcp';
import { reviewWebFetch, parseReviewWebResponse } from '../_lib/api';
import { savePrivateSet, deletePrivateSet } from '../actions';
import styles from '../reviews.module.css';
import { Button } from '../../_components/Button';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Signal Sets — Iron Bro', robots: { index: false, follow: false } };
export default async function PrivateSetsPage({
    searchParams,
}: {
    searchParams: Promise<{ setId?: string; error?: string }>;
}) {
    const { setId, error } = await searchParams;
    const [response, me] = await Promise.all([
        reviewWebFetch(`/api/web/private-sets${setId ? `?setId=${encodeURIComponent(setId)}` : ''}`),
        reviewWebFetch('/api/web/access'),
    ]);
    if (response.status === 401) redirect('/?openLoginModal=true');
    if (!response.ok)
        return (
            <ReviewShell>
                <p role="alert" className={styles.error}>
                    Could not load this private collection.
                </p>
            </ReviewShell>
        );
    const { sets } = await parseReviewWebResponse(response, GetPrivateSets_Output_Schema);
    const access = me.ok ? await parseReviewWebResponse(me, WebAccess_Output_Schema) : null;
    const canEdit = access?.capabilities['private-set:write'] === true;
    const selected = setId ? sets[0] : undefined;
    return (
        <ReviewShell>
            {error && (
                <p role="alert" className={styles.error}>
                    {error === 'in-use' ? (
                        <>This Signal Set is used by a Review Profile. Remove it from the
                            <Link href="/reviews/profiles"> linked profiles</Link> before deleting the set.</>
                    ) : (
                        'Operation failed. Check signal IDs, duplicates, revision and current contribution access.'
                    )}
                </p>
            )}
            <section className={styles.panel}>
                <h2>Your signal sets</h2>
                <p className={styles.hint}>
                    Private sets stay owner-only and never appear in the public sets directory. They stay readable in
                    both contribution modes.
                </p>
                {sets.length === 0 && <p>No signal sets saved.</p>}
                <div className={styles.grid}>
                    {sets.map((set) => (
                        <Link className={styles.item} key={set.id} href={`/reviews/sets?setId=${set.id}`}>
                            <strong>{set.name}</strong>
                            <span>{set.description ?? 'No description'}</span>
                            <small>
                                Revision {set.revision}
                                {set.signalIds ? ` · ${set.signalIds.length} signals` : ''}
                            </small>
                        </Link>
                    ))}
                </div>
                {setId && (
                    <p>
                        <Link href="/reviews/sets">All signal sets / create new</Link>
                    </p>
                )}
            </section>
            <section className={styles.panel}>
                <h2>{selected ? 'Edit signal set' : 'Create signal set'}</h2>
                {!canEdit ? (
                    <p className={styles.warning}>
                        The High Ground is required to create or modify private sets. Your saved sets remain available
                        for owner-only reading during a 24-hour restriction.
                    </p>
                ) : (
                    <form action={savePrivateSet} className={styles.form}>
                        {selected && (
                            <>
                                <input type="hidden" name="setId" value={selected.id} />
                                <input type="hidden" name="revision" value={selected.revision} />
                            </>
                        )}
                        <label className={styles.field}>
                            Name
                            <input name="name" required maxLength={120} defaultValue={selected?.name ?? ''} />
                        </label>
                        <label className={styles.field}>
                            Description
                            <textarea name="description" maxLength={500} defaultValue={selected?.description ?? ''} />
                        </label>
                        <label className={styles.field}>
                            Published signal IDs (one per line)
                            <textarea name="signalIds" defaultValue={selected?.signalIds?.join('\n') ?? ''} rows={10} />
                        </label>
                        <p className={styles.hint}>
                            Saving replaces the complete set membership. Only existing published signal IDs are
                            accepted. The set ID can be selected in an authorized High Ground review.
                        </p>
                        <Button type="submit">{selected ? 'Save revision' : 'Create signal set'}</Button>
                    </form>
                )}
                {selected && canEdit && (
                    <form action={deletePrivateSet}>
                        <input type="hidden" name="setId" value={selected.id} />
                        <Button type="submit" variant="secondary">
                            Delete this signal set
                        </Button>
                    </form>
                )}
            </section>
        </ReviewShell>
    );
}
