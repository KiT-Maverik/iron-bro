import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
    title: 'Verify Iron Bro ownership',
    robots: { index: false, follow: false },
    referrer: 'no-referrer',
};
export default async function VerifyIronbro({
    params,
    searchParams,
}: {
    params: Promise<{ token: string }>;
    searchParams: Promise<{ error?: string }>;
}) {
    const { token } = await params;
    const { error } = await searchParams;
    if (!/^ibclaim_[A-Za-z0-9_-]{43}$/.test(token)) notFound();
    return (
        <main style={{ maxWidth: 560, margin: '80px auto', padding: 24 }}>
            <h1>Verify your email</h1>
            <p>Enter the eight-digit one-time code sent to your inbox. It expires after ten minutes.</p>
            {error && <p role="alert">Invalid, expired or already-used code.</p>}
            <form method="post" action="/api/ironbro/claim/complete">
                <input type="hidden" name="claimToken" value={token} />
                <label>
                    Verification code{' '}
                    <input
                        type="text"
                        name="code"
                        inputMode="numeric"
                        pattern="[0-9]{8}"
                        minLength={8}
                        maxLength={8}
                        required
                        autoComplete="one-time-code"
                    />
                </label>
                <button type="submit">Claim agent</button>
            </form>
        </main>
    );
}
