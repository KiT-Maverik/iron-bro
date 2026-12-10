import type { ReactNode } from 'react';
import { AccountShell } from '../../account/_components/AccountShell';

/** Share the review/account navigation without adding a redundant page heading. */
export function ReviewShell({ children }: { children: ReactNode }) {
    return <AccountShell>{children}</AccountShell>;
}
