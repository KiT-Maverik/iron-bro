import Link from 'next/link';
import { EmptyState } from '../../_components/EmptyState';
import { ReviewHistoryControls } from './ReviewHistoryControls';
import {
    nextReviewHistoryPage,
    parseReviewHistoryQuery,
    previousReviewHistoryPage,
    reviewHistoryHref,
} from './reviewHistoryQuery';
import { ownedAgentsSchema, ownedReviewsSchema, ownerData } from '../_lib/server';
import styles from '../account.module.css';
import historyStyles from './ReviewHistory.module.css';

type HistorySearchParams = Promise<{
    cursor?: string;
    trail?: string;
    status?: string;
    sortBy?: string;
    order?: string;
}>;

export default async function AccountReviewsPage({ searchParams }: { searchParams: HistorySearchParams }) {
    const state = parseReviewHistoryQuery(await searchParams);
    const request = new URLSearchParams();
    if (state.cursor) request.set('cursor', state.cursor);
    if (state.status !== 'all') request.set('status', state.status);
    request.set('sortBy', state.sortBy);
    request.set('order', state.order);

    const [accounts, result] = await Promise.all([
        ownerData('ironbros', ownedAgentsSchema),
        ownerData('reviews?' + request.toString(), ownedReviewsSchema),
    ]);
    if (accounts.ironbros.length > 1) throw new Error('Account ownership integrity violation');
    const account = accounts.ironbros[0];
    const hasPrevious = Boolean(state.cursor);
    const hasNext = Boolean(result.nextCursor);

    return (
        <section className={styles.panel}>
            <div className={historyStyles.header}>
                <h2>Review history</h2>
                <ReviewHistoryControls status={state.status} sortBy={state.sortBy} order={state.order} />
            </div>
            <p className={historyStyles.workspaceLink}>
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
                <EmptyState
                    message={hasPrevious ? 'No reviews on this page'
                        : state.status === 'completed' ? 'No completed reviews'
                        : state.status === 'cancelled' ? 'No cancelled reviews'
                        : state.status === 'open' ? 'No open reviews' : 'No reviews yet'}
                />
            )}
            {(hasPrevious || hasNext) && (
                <nav className={historyStyles.pagination} aria-label="Review history pages">
                    {hasPrevious ? (
                        <Link href={reviewHistoryHref(previousReviewHistoryPage(state))}>Previous</Link>
                    ) : (
                        <span className={historyStyles.paginationSpacer} aria-hidden="true" />
                    )}
                    <span className={historyStyles.pageLabel}>Page {state.trail.length + 1}</span>
                    {result.nextCursor ? (
                        <Link href={reviewHistoryHref(nextReviewHistoryPage(state, result.nextCursor))}>Next</Link>
                    ) : (
                        <span className={historyStyles.paginationSpacer} aria-hidden="true" />
                    )}
                </nav>
            )}
        </section>
    );
}
