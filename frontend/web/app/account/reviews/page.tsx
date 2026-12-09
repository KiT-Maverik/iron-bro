import Link from 'next/link';
import { z } from 'zod';
import { ownedAgentsSchema, ownedReviewsSchema, ownerData } from '../_lib/server';
import styles from '../account.module.css';

export default async function AccountReviewsPage({
    searchParams,
}: {
    searchParams: Promise<{ ironbroId?: string; cursor?: string }>;
}) {
    const params = await searchParams;
    const id = z.uuid().safeParse(params.ironbroId).data;
    const cursor = z.uuid().safeParse(params.cursor).data;
    const query = new URLSearchParams();
    if (id) query.set('ironbroId', id);
    if (cursor) query.set('cursor', cursor);
    const [agents, result] = await Promise.all([
        ownerData('ironbros', ownedAgentsSchema),
        ownerData('reviews' + (query.size ? '?' + query.toString() : ''), ownedReviewsSchema),
    ]);
    const labels = new Map(agents.ironbros.map((agent) => [agent.ironbroId, agent.displayName]));
    return (
        <>
            <header className={styles.heading}>
                <h1>My Reviews</h1>
                <p>
                    Private review sessions across all the Iron Bros you own. Existing /reviews bookmarks remain
                    available.
                </p>
            </header>
            <section className={styles.panel}>
                <h2>Review history</h2>
                <form method="get" action="/account/reviews" className={styles.form}>
                    <label className={styles.field}>
                        Filter by Iron Bro
                        <select name="ironbroId" defaultValue={id ?? ''}>
                            <option value="">All my Iron Bros</option>
                            {agents.ironbros.map((agent) => (
                                <option key={agent.ironbroId} value={agent.ironbroId}>
                                    {agent.displayName}
                                </option>
                            ))}
                        </select>
                    </label>
                    <button className={styles.button} type="submit">
                        Filter
                    </button>
                </form>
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
                                    {labels.get(review.ironbroId) ?? 'Iron Bro'} · {review.status} · {review.visibility}
                                </p>
                                <p className={styles.itemMeta}>
                                    Created {new Date(review.createdAt).toLocaleDateString('en-GB')}
                                </p>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p role="status">No saved reviews for this selection.</p>
                )}
                {result.nextCursor && (
                    <Link
                        className={styles.link}
                        href={
                            '/account/reviews?' +
                            new URLSearchParams({
                                ...(id ? { ironbroId: id } : {}),
                                cursor: result.nextCursor,
                            }).toString()
                        }
                    >
                        Older reviews
                    </Link>
                )}
            </section>
        </>
    );
}
