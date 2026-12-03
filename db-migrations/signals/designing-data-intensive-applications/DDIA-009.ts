import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/designing-data-intensive-applications/DDIA-009.md; early-release provenance in adjacent notes. */
const signal = {
    slug: 'ddia-former-leader-continues-accepting-writes-after-failover',
    name: 'Former Leader Continues Accepting Writes After Failover',
    summary:
        'A leader replacement can become authoritative while the old leader is still able to perform or acknowledge writes, without an enforceable fencing or epoch guard.',
    source: 'ai',
    category: 'RLB',
    areas: ['database'],
    problem:
        'After a suspected failure or network partition, the cluster promotes a replacement leader. The old leader may not know that it has been demoted and can continue accepting writes or performing associated exclusive work. If downstream storage or consumers do not reject stale leader epochs, two parties may act as the authoritative writer.',
    consequences:
        '- Divergent history, lost or conflicting writes, double execution of a leader-only job, or corruption of an exclusive state transition.\n- An automatic failover that improves availability may create an integrity incident when leadership is only an advisory belief.',
    detection:
        '- Trace election/lease, promotion and write paths, including _actual enforcement_ of leader generation/epoch or fencing tokens at shared resources, not merely leader flags in process memory.\n- Simulate a partitioned old leader and promoted replacement; establish whether the former can still commit or externally publish exclusive effects.\n- Distinguish a correctly fenced datastore-provided failover contract from custom leader logic; do not assume all single-leader databases lack protection.',
    remediation:
        '- Enforce monotonically increasing leadership terms, epochs or fencing tokens at the resource that accepts exclusive writes; reject operations from an obsolete term.\n- Stop old-leader traffic, make clients rediscover the authoritative endpoint, and test failover/rejoin under delayed messages and process pauses.',
    exceptions:
        '- A database or coordination system may already ensure old-leader write rejection through its own authoritative protocol.\n- Read-only replicated nodes and independent idempotent workers do not require a global single-writer constraint without a relevant invariant.',
    supportingPublications: ['designing-data-intensive-applications'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['designing-data-intensive-applications'] as const satisfies readonly SignalSetSlug[];
export default signal;
