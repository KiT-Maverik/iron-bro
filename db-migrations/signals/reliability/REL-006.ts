import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/reliability/REL-006.md. No database-managed fields. */
const signal = {
    slug: 'persistent-runtime-state-grows-without-reclamation',
    name: 'Persistent Runtime State Grows Without Reclamation',
    summary:
        'Operational data, logs or cache entries accumulate without an effective bounded retention or cleanup policy.',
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
        'A long-running service continuously accumulates files, log data, history records, session objects or cache entries without enforceable retention, eviction, archival or capacity budgets. The steady growth persists beyond normal deployment or operation cycles.',
    consequences:
        '- Disk exhaustion, database degradation, memory pressure and recurring manual cleanups or restarts.\n- The failure may emerge only after long uptime or data growth, escaping short functional and load tests.',
    detection:
        '- **Streaming join state (Kleppmann, Ch. 11):** For stream-stream/session correlation, inspect how long unmatched events and per-key indexes remain resident. Determine whether a bounded time interval, watermark, TTL or explicit event-completion rule releases state. Compare retention with actual valid late-match semantics: blindly pruning unmatched events is a correctness regression; never pruning without an operational bound can exhaust state stores.\n\n- For transaction stores, check whether obsolete operational and historical data are tiered or archived, and whether retention matches read patterns and legal obligations. For caches, inspect effective memory/item limits and invalidation/eviction behavior, rather than treating a configured TTL as proof of a bounded working set.\n- Enumerate persistent and in-memory structures that grow with requests, users or elapsed time. For each, locate maximum cardinality/size, retention owner, cleanup trigger and operational storage budget.\n- Estimate growth from real traffic/size bounds and compare to intended service lifetime; confirm whether lifecycle management occurs in cloud logging, database TTL, external object storage or platform facilities.\n- Do not require deletion when indefinite retention is mandated and funded: durable archival, tiering and explicit bounded budgets can address the risk.',
    remediation:
        '- Introduce suitable TTL, quotas, log rotation, archival, bounded caching or lifecycle policies; verify referential/business integrity of purges and legal retention requirements.\n- Include long-duration/volume tests and observability for retained size and reclamation failures. Prefer automatic documented cleanup over incident-driven manual intervention.',
    exceptions:
        '- Small fixed-size datasets, explicitly unlimited archival stores with monitored budgets and immutable audit records may legitimately grow; safe data removal must respect retention and compliance policy.',
    supportingPublications: ['designing-data-intensive-applications', 'release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'designing-data-intensive-applications',
    'release-it-1e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
