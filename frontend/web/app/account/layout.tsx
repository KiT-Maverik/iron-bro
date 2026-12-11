import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { AccountShell } from './_components/AccountShell';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import { accessQueryKey } from './_lib/accessQueryKey';
import { getOwner, ownerData, accountAccessSchema } from './_lib/server';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'My Account — Iron Bro', robots: { index: false, follow: false } };
export default async function AccountLayout({ children }: { children: ReactNode }) {
    // Preserve the human-only boundary and the server-backed Superuser authorization state.
    await getOwner();
    const access = await ownerData('access', accountAccessSchema);
    const queryClient = new QueryClient();
    queryClient.setQueryData(accessQueryKey, access);
    return (
        <HydrationBoundary state={dehydrate(queryClient)}>
            <AccountShell>{children}</AccountShell>
        </HydrationBoundary>
    );
}
