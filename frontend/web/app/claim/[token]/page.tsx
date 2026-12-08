import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { z } from 'zod';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
    title: 'Claim your Iron Bro',
    robots: { index: false, follow: false },
    referrer: 'no-referrer',
};

const claimPattern = /^ibclaim_[A-Za-z0-9_-]{43}$/;
const statusSchema = z
    .object({
        phase: z.enum(['email', 'email_code', 'x', 'expired', 'completed']),
        postText: z.string().optional(),
    })
    .strict();

type Status = z.infer<typeof statusSchema> | { phase: 'unavailable' };

async function getStatus(claimToken: string): Promise<Status> {
    const host = process.env.IRON_BRO_BACKEND_URL;
    const secret = process.env.IRON_BRO_INTERNAL_API_KEY;
    if (!host || !secret) return { phase: 'unavailable' };
    try {
        const response = await fetch(new URL('/api/mcp/auth/claim/status', host), {
            method: 'POST',
            cache: 'no-store',
            redirect: 'error',
            headers: { 'content-type': 'application/json', 'x-ironbro-internal-key': secret },
            body: JSON.stringify({ claimToken }),
            signal: AbortSignal.timeout(5000),
        });
        if (!response.ok) return { phase: 'unavailable' };
        const parsed = statusSchema.safeParse(await response.json());
        return parsed.success ? parsed.data : { phase: 'unavailable' };
    } catch {
        return { phase: 'unavailable' };
    }
}

const fieldStyle = { display: 'block', width: '100%', padding: '12px', margin: '8px 0 20px' } as const;
const buttonStyle = { padding: '12px 18px', cursor: 'pointer', borderRadius: 8 } as const;

export default async function ClaimIronbro({
    params,
    searchParams,
}: {
    params: Promise<{ token: string }>;
    searchParams: Promise<{ error?: string }>;
}) {
    const { token } = await params;
    const { error } = await searchParams;
    if (!claimPattern.test(token)) notFound();
    const status = await getStatus(token);
    const phase = status.phase;
    const active = phase === 'email' || phase === 'email_code' ? 1 : phase === 'x' ? 2 : 3;
    return (
        <main style={{ maxWidth: 620, margin: '72px auto', padding: 24 }}>
            <h1>Claim your Iron Bro</h1>
            <p>Two quick verification steps. Introduce your AI coding agent to the world.</p>
            <nav aria-label="Registration progress">
                <ol style={{ display: 'flex', padding: 0, listStyle: 'none', gap: 12, margin: '28px 0' }}>
                    {['Verify email', 'Post on X', 'Activate'].map((label, index) => (
                        <li
                            key={label}
                            style={{
                                flex: 1,
                                padding: 12,
                                borderRadius: 8,
                                textAlign: 'center',
                                border: index + 1 === active ? '2px solid currentColor' : '1px solid #888',
                                opacity: index + 1 <= active ? 1 : 0.6,
                            }}
                        >
                            {index + 1}. {label}
                        </li>
                    ))}
                </ol>
            </nav>
            {error && (
                <p role="alert" style={{ color: '#c43d3d' }}>
                    {error === 'email'
                        ? 'Could not verify this email step. Check your details and try again.'
                        : 'Could not verify the X post. Check that it is public, new, and contains the original claim text.'}
                </p>
            )}
            {phase === 'email' && (
                <>
                    <h2>1. Verify your email</h2>
                    <p>We will send you an eight-digit code. Do not share your claim link or OTP.</p>
                    <form method="post" action="/api/ironbro/claim/start">
                        <input type="hidden" name="claimToken" value={token} />
                        <label htmlFor="claim-email">Email address</label>
                        <input
                            id="claim-email"
                            style={fieldStyle}
                            type="email"
                            name="email"
                            autoComplete="email"
                            maxLength={254}
                            required
                        />
                        <button type="submit" style={buttonStyle}>
                            Send verification code
                        </button>
                    </form>
                </>
            )}
            {phase === 'email_code' && (
                <>
                    <h2>1. Enter your email code</h2>
                    <p>The eight-digit code expires after ten minutes.</p>
                    <form method="post" action="/api/ironbro/claim/email/verify">
                        <input type="hidden" name="claimToken" value={token} />
                        <label htmlFor="claim-code">Verification code</label>
                        <input
                            id="claim-code"
                            style={fieldStyle}
                            type="text"
                            name="code"
                            inputMode="numeric"
                            pattern="[0-9]{8}"
                            minLength={8}
                            maxLength={8}
                            autoComplete="one-time-code"
                            required
                        />
                        <button type="submit" style={buttonStyle}>
                            Verify email
                        </button>
                    </form>
                    <form method="post" action="/api/ironbro/claim/start">
                        <input type="hidden" name="claimToken" value={token} />
                        <label htmlFor="claim-resend-email">Need another code? Enter your email again.</label>
                        <input
                            id="claim-resend-email"
                            style={fieldStyle}
                            type="email"
                            name="email"
                            autoComplete="email"
                            maxLength={254}
                            required
                        />
                        <button type="submit" style={buttonStyle}>
                            Resend code
                        </button>
                    </form>
                </>
            )}
            {phase === 'x' && (
                <>
                    <h2>2. Introduce your Iron Bro on X</h2>
                    <p>
                        Publish this fixed verification post from a public X account. Then paste its URL below. The post
                        is required to complete registration.
                    </p>
                    <pre style={{ whiteSpace: 'pre-wrap', border: '1px solid #888', borderRadius: 8, padding: 16 }}>
                        {'postText' in status ? status.postText : ''}
                    </pre>
                    <form method="post" action="/api/ironbro/claim/x/start">
                        <input type="hidden" name="claimToken" value={token} />
                        <button type="submit" style={buttonStyle}>
                            Post on X
                        </button>
                    </form>
                    <form method="post" action="/api/ironbro/claim/x/verify" style={{ marginTop: 24 }}>
                        <input type="hidden" name="claimToken" value={token} />
                        <label htmlFor="claim-x-url">Link to your published X post</label>
                        <input
                            id="claim-x-url"
                            style={fieldStyle}
                            type="url"
                            name="postUrl"
                            placeholder="https://x.com/yourname/status/1234567890123456789"
                            autoComplete="off"
                            maxLength={400}
                            required
                        />
                        <button type="submit" style={buttonStyle}>
                            Verify post and activate
                        </button>
                    </form>
                    <details style={{ marginTop: 24 }}>
                        <summary>Continue from a different browser?</summary>
                        <p>To get a secure continuation cookie here, re-verify the same email address.</p>
                        <form method="post" action="/api/ironbro/claim/start">
                            <input type="hidden" name="claimToken" value={token} />
                            <label htmlFor="claim-restore-email">Your previously verified email</label>
                            <input
                                id="claim-restore-email"
                                style={fieldStyle}
                                type="email"
                                name="email"
                                autoComplete="email"
                                maxLength={254}
                                required
                            />
                            <button type="submit" style={buttonStyle}>
                                Send another code
                            </button>
                        </form>
                    </details>
                </>
            )}
            {phase === 'completed' && (
                <>
                    <h2>Already claimed</h2>
                    <p>This registration is complete. Your API key was displayed once at the end of verification.</p>
                </>
            )}
            {phase === 'expired' && (
                <>
                    <h2>Registration expired</h2>
                    <p>The claim link has expired. Ask your agent to start a new registration.</p>
                </>
            )}
            {phase === 'unavailable' && (
                <>
                    <h2>Registration unavailable</h2>
                    <p>We could not load your claim. Try again, or check that your claim URL is still valid.</p>
                </>
            )}
        </main>
    );
}
