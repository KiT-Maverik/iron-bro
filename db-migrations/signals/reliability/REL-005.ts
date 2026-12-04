import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/reliability/REL-005.md. No database-managed fields. */
const signal = {
    slug: 'pooled-connections-outlive-their-network-validity',
    name: 'Pooled Connections Outlive Their Network Validity',
    summary:
        'A pool reuses connections after network or intermediary idle expiry without effective validation and recovery.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['backend', 'infrastructure'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'An application retains idle transport connections across firewall, load-balancer or database idle timeouts and later reuses them as though they were still viable. Under a traffic surge, multiple requests can simultaneously acquire stale handles and block or fail before the pool recovers.',
    consequences:
        '- After an idle interval, a predictable burst of stale connection failures can exhaust worker capacity and stall a service.\n- Failure often appears unrelated to the underlying network lifetime mismatch because the application successfully held objects in its pool.',
    detection:
        '- During active/passive failover, check that clients and pools do not assume a previously established connection remains valid merely because the service address is stable. A virtual IP or stable DNS name preserves routing identity, not the underlying TCP session or pending transaction.\n- When a request experiences a connection-level error, confirm that the pool marks the borrowed resource unusable before return. A single poisoned connection repeatedly reissued to new callers can cause disproportionately many failures, even without an idle firewall timeout.\n- Trace pool max lifetime, idle eviction, keepalive, validation-on-borrow, validation timeout and retry-on-stale policies against intermediary and server timeouts.\n- Inspect whether transport errors invalidate and replace pooled objects. In an integration test, let connections become idle beyond intermediary lifetime, then resume concurrent usage and observe bounded recovery.\n- Do not flag persistent connections just because they can become stale: detect an actual lifetime mismatch or ineffective recovery. A generic remote-call timeout signal (BE-005) does not cover this specific pool lifecycle defect.',
    remediation:
        '- Use pool eviction/max-lifetime lower than relevant infrastructure expiry, supported transport keepalives or bounded validation; promptly discard invalid connections and limit retry amplification.\n- Instrument stale-connection errors and pool waiters; test idle-to-burst transitions. Prefer maintained client/pool defaults when they already handle this case.',
    exceptions:
        '- Modern managed pools often check connection health or recover transparently; a short-lived, low-traffic client may not need persistent pools. Keeping connections open is not inherently problematic.',
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
