import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

/** Preserve old bookmarks and in-flight verification notices on the consolidated page. */
export default async function PrivacyRedirect({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
    const { notice } = await searchParams;
    const nextNotice = notice === 'anonymization-updated' || notice === 'security-unavailable'
        ? '?notice=' + notice
        : '';
    redirect('/reviews/security' + nextNotice);
}
