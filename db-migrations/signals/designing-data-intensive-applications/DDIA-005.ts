import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/designing-data-intensive-applications/DDIA-005.md; early-release provenance in adjacent notes. */
const signal = {
    slug: 'ddia-read-after-write-path-ignores-replica-visibility-lag',
    name: 'Read-After-Write Path Ignores Replica Visibility Lag',
    summary:
        "A user-facing flow acknowledges a write and immediately reads from an asynchronously replicated follower although the flow requires the user's new value to be visible.",
    source: 'ai',
    category: 'CRS',
    areas: ['database', 'backend'],
    problem:
        'A write is committed on a leader while a subsequent read by the same user can be routed to an asynchronously lagging follower. The application promises or assumes read-your-writes consistency but lacks session-aware routing, version tracking, leader reads or another verified read barrier.',
    consequences:
        '- A just-created object, edited profile or submitted comment can appear missing or revert immediately after a success response.\n- Client retry and duplicate-creation behavior may turn a transient stale read into a persistent business problem.',
    detection:
        '- Trace the same-user write-acknowledgment and following read path across services, replica routing, caches and load balancing; determine whether the follow-up read is allowed on lagging followers.\n- Inspect read-after-write guarantees, session tokens, commit-position propagation, sticky routing, replica-lag checks and tests that delay replication on purpose.\n- Verify whether the user flow actually promises immediate self-visibility; generic eventual consistency alone is not a defect.',
    remediation:
        '- Route consistency-sensitive follow-up reads to an appropriate leader or replica that has applied at least the acknowledged commit, with a bounded fallback.\n- Propagate session/version tokens across devices or use an explicit freshness window where feasible; document relaxed guarantees for independent read paths.',
    exceptions:
        '- Read-heavy feeds, approximate counters and asynchronously updated public views may intentionally allow stale reads.\n- A follower already has synchronous or version-verified visibility, or the UI explicitly waits for eventual completion, so leader routing is unnecessary.',
    supportingPublications: ['designing-data-intensive-applications'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['designing-data-intensive-applications'] as const satisfies readonly SignalSetSlug[];
export default signal;
