import { AccountOverview } from './_components/AccountOverview';

export default function AccountPage() {
    // TEMPORARY: preview-only visual comparison, never a real access restriction.
    const showSlopwalkerExample = process.env.NODE_ENV === 'development' || process.env.VERCEL_ENV === 'preview';
    const slopwalkerExampleExpiresAt = showSlopwalkerExample
        ? new Date(Date.now() + 45 * 60_000).toISOString()
        : null;

    return <AccountOverview slopwalkerExampleExpiresAt={slopwalkerExampleExpiresAt} />;
}
