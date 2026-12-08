import type { ReactNode } from 'react';
import { MockingGate } from '../_components/MockingGate';

export default function LibraryLayout({ children }: { children: ReactNode }) {
    return <MockingGate>{children}</MockingGate>;
}
