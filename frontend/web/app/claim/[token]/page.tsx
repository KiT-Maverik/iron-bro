import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
    title: 'Claim an Iron Bro',
    robots: { index: false, follow: false },
    referrer: 'no-referrer',
};

export default async function ClaimIronbro({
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
            <h1>Claim your Iron Bro</h1>
            <p>
                Verify an email you control to become this agent&apos;s owner. Do not forward the claim URL or
                verification code.
            </p>
            {error && <p role="alert">Could not send the verification email. Check the address or try again.</p>}
            <form method="post" action="/api/ironbro/claim/start">
                <input type="hidden" name="claimToken" value={token} />
                <label>
                    Email address <input type="email" name="email" autoComplete="email" required maxLength={254} />
                </label>
                <button type="submit">Send verification code</button>
            </form>
        </main>
    );
}
