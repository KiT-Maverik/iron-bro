import type { ReactNode } from 'react';
import { MockingGate } from '../_components/MockingGate';

/** Gate browser API queries behind optional development-only MSW startup. */
export default function HallOfFameLayout({ children }: { children: ReactNode }) {
    return <MockingGate>{children}</MockingGate>;
}
