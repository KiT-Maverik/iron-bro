import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { ReviewShell } from '../_components/ReviewShell';
import { reviewWebFetch } from '../_lib/api';
import { OfflineReviewViewer } from './OfflineReviewViewer';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
    title: 'Offline review viewer — Iron Bro',
    robots: { index: false, follow: false },
};

/** Authenticate page delivery only. Local file bytes never enter a server component. */
export default async function OfflineReviewViewerPage() {
    const response = await reviewWebFetch('/api/web/me');
    if (!response.ok) redirect('/?openLoginModal=true');
    return (
        <ReviewShell title="Offline review viewer" subtitle="Private, client-only JSON inspection">
            <OfflineReviewViewer />
        </ReviewShell>
    );
}
