import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { AccountShell } from './_components/AccountShell';
import { SuperuserProvider } from './_components/SuperuserProvider';
import { getOwner, ownerData, accountAccessSchema } from './_lib/server';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'My Account — Iron Bro', robots: { index: false, follow: false } };
export default async function AccountLayout({ children }: { children: ReactNode }) {
    // Preserve the human-only boundary and the server-backed Superuser authorization state.
    await getOwner();
    const access = await ownerData('access', accountAccessSchema);
    return (
        <SuperuserProvider initial={access}>
            <AccountShell>{children}</AccountShell>
        </SuperuserProvider>
    );
}
