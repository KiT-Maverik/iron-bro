import { redirect, notFound } from 'next/navigation';
import { z } from 'zod';

/** Single canonical review-detail UI: preserve old My Account deep links without a duplicate screen. */
export default async function AccountReviewDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const id = z.uuid().safeParse((await params).id).data;
    if (!id) notFound();
    redirect('/reviews/' + id);
}
