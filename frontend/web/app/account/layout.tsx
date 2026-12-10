import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { AccountShell } from './_components/AccountShell';
import { getOwner } from './_lib/server';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'My Account — Iron Bro', robots: { index: false, follow: false } };
export default async function AccountLayout({ children }: { children: ReactNode }) {
    // Enforce the human-only boundary at the route shell, not only inside fetches.
    // A limited ibagent_ cookie does not pass this check.
    await getOwner();
    return <AccountShell>{children}</AccountShell>;
}
