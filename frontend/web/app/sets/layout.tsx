import type { ReactNode } from 'react';
import { MockingGate } from '../_components/MockingGate';

/** Wait for dev-only API mocks before making catalog requests. */
export default function SetsLayout({ children }: { children: ReactNode }) {
    return <MockingGate>{children}</MockingGate>;
}
