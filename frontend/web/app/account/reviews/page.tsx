import Link from 'next/link';
import { z } from 'zod';
import { ownedAgentsSchema, ownedReviewsSchema, ownerData } from '../_lib/server';
import styles from '../account.module.css';

export default async function AccountReviewsPage({ searchParams }: { searchParams: Promise<{ cursor?: string }> }) {
    const cursor = z.uuid().safeParse((await searchParams).cursor).data;
    const [accounts, result] = await Promise.all([
        ownerData('ironbros', ownedAgentsSchema),
        ownerData('reviews' + (cursor ? '?cursor=' + encodeURIComponent(cursor) : ''), ownedReviewsSchema),
    ]);
    if (accounts.ironbros.length > 1) throw new Error('Account ownership integrity violation');
    const account = accounts.ironbros[0];
    return (
        <>
            <header className={styles.heading}>
                <h1>My Reviews</h1>
                <p>
                    Review sessions belonging to your Iron Bro account, including work from parallel external clients.
                </p>
            </header>
            <section className={styles.panel}>
                <h2>Review history</h2>
                <p>
                    <Link className={styles.link} href="/reviews">
                        Open full review workspace for export, sharing, comparison and profiles
                    </Link>
                </p>
                {result.reviews.length ? (
                    <ul className={styles.list}>
                        {result.reviews.map((review) => (
                            <li className={styles.listItem} key={review.reviewSessionId}>
                                <strong>
                                    <Link className={styles.link} href={'/account/reviews/' + review.reviewSessionId}>
                                        {review.name ?? 'Review ' + review.reviewSessionId.slice(0, 8)}
                                    </Link>
                                </strong>
                                <p className={styles.itemMeta}>
                                    {account?.displayName ?? 'Iron Bro'} · {review.status} · {review.visibility}
                                </p>
                                <p className={styles.itemMeta}>
                                    Created {new Date(review.createdAt).toLocaleDateString('en-GB')}
                                </p>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p role="status">No saved reviews yet.</p>
                )}
                {result.nextCursor && (
                    <Link className={styles.link} href={'/account/reviews?cursor=' + result.nextCursor}>
                        Older reviews
                    </Link>
                )}
            </section>
        </>
    );
}
