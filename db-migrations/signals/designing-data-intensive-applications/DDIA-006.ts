import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/designing-data-intensive-applications/DDIA-006.md; early-release provenance in adjacent notes. */
const signal = {
    slug: 'ddia-replica-switching-reverses-a-client-s-observed-state',
    name: "Replica Switching Reverses a Client's Observed State",
    summary:
        'Successive reads by one client can move from a newer replica to an older one, making previously visible committed data disappear despite a monotonic-read requirement.',
    source: 'ai',
    category: 'CRS',
    areas: ['database', 'backend'],
    problem:
        'When a client reads replicated state across asynchronously updated followers without any lower-bound version or session consistency, a later read can return an _older_ snapshot than an earlier one. Unlike read-your-writes, this anomaly may affect a user who did not produce the write.',
    consequences:
        '- Users can see an existing message or completed operation disappear and then reappear after another request.\n- A workflow that uses observed state for follow-up decisions may incorrectly repeat work or skip a step.',
    detection:
        '- Trace follower selection across consecutive reads by one client or session and check whether newer-observed read positions are preserved.\n- Under controlled replication delay, read an update from a fresh follower, switch affinity to a lagged follower, and inspect whether the application prevents regression for consistency-sensitive views.\n- Do not treat a deliberately historical snapshot, explicitly eventual feed or user-requested time travel as a monotonic-read guarantee.',
    remediation:
        '- Use session stickiness to a suitable replica, route to a follower with an adequate applied position, or maintain a lower-bound version token on the read path.\n- Apply the guard only where user journeys or business invariants require monotonic visibility, and define fallback behavior under lag.',
    exceptions:
        '- An explicitly eventual or independently sampled analytics view need not provide a monotonic session guarantee.\n- Single-leader reads or a database/client library already enforcing monotonic reads satisfy this concern.',
    supportingPublications: ['designing-data-intensive-applications'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['designing-data-intensive-applications'] as const satisfies readonly SignalSetSlug[];
export default signal;
