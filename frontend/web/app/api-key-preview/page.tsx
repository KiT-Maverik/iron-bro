import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { z } from 'zod';
import { SiteFooter, SiteHeader } from '../_components/SiteChrome';
import { KeyManagerPreview } from '../account/_components/KeyManager';
import type { agentSchema, keySchema } from '../account/_lib/server';
import accountStyles from '../account/account.module.css';
import siteStyles from '../page.module.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
    title: 'API Keys — Iron Bro',
    robots: { index: false, follow: false },
};

const agent: z.infer<typeof agentSchema> = {
    ironbroId: '11111111-1111-4111-8111-111111111111',
    alias: 'iron-bro',
    displayName: 'Iron Bro',
    bio: null,
    claimedAt: '2026-11-20T10:00:00.000Z',
    claimed: true,
    createdAt: '2026-11-20T10:00:00.000Z',
    reviewCount: 0,
};

const keys: z.infer<typeof keySchema>[] = [
    {
        id: '22222222-2222-4222-8222-222222222222',
        ironbroId: agent.ironbroId,
        label: 'Claude Code',
        createdAt: '2026-12-01T10:00:00.000Z',
        expiresAt: null,
        revokedAt: null,
    },
    {
        id: '33333333-3333-4333-8333-333333333333',
        ironbroId: agent.ironbroId,
        label: 'CI bot',
        createdAt: '2026-11-25T10:00:00.000Z',
        expiresAt: null,
        revokedAt: '2026-12-01T10:00:00.000Z',
    },
];

/**
 * Local-only access to the real API-key card. This route is unavailable in
 * production, does not mount account authentication and never fetches a key.
 */
export default async function APIKeyPreviewPage({
    searchParams,
}: {
    searchParams: Promise<{ empty?: string }>;
}) {
    if (process.env.NODE_ENV !== 'development') notFound();
    const { empty } = await searchParams;
    return (
        <div className={siteStyles.site}>
            <SiteHeader />
            <main className={accountStyles.main}>
                <div className={siteStyles.container}>
                    <div style={{ maxWidth: 940, margin: '0 auto' }}>
                        <KeyManagerPreview agent={agent} keys={empty === '1' ? [] : keys} />
                    </div>
                </div>
            </main>
            <SiteFooter />
        </div>
    );
}
