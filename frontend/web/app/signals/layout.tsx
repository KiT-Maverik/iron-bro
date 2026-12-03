import type { ReactNode } from 'react';

import { MockingGate } from '../_components/MockingGate';

/** Only catalog routes wait for MSW; the home/Q&A pages render independently. */
export default function SignalsLayout({ children }: { children: ReactNode }) {
    return <MockingGate>{children}</MockingGate>;
}
