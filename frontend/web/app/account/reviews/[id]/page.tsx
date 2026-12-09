import { notFound } from 'next/navigation';
import { z } from 'zod';
import { WebReviewDetail_Output_Schema } from '@iron-bro/contracts/api';
import { ReviewStats } from '../../../reviews/_components/ReviewStats';
import { ownerData } from '../../_lib/server';
import styles from '../../account.module.css';

export default async function AccountReviewDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const id = z.uuid().safeParse((await params).id).data;
    if (!id) notFound();
    const { review } = await ownerData('reviews/' + id, WebReviewDetail_Output_Schema);
    return (
        <>
            <header className={styles.heading}>
                <h1>{review.name ?? 'Review details'}</h1>
                <p>
                    {review.status} · {review.visibility} · {new Date(review.createdAt).toLocaleDateString('en-GB')}
                </p>
            </header>
            <section className={styles.panel}>
                <h2>Review</h2>
                <p>{review.description ?? 'No description.'}</p>
                <p className={styles.itemMeta}>
                    Review session ID: <code>{id}</code>
                </p>
            </section>
            <ReviewStats review={review} />
        </>
    );
}
