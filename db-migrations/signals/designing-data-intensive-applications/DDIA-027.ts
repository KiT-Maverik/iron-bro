import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/designing-data-intensive-applications/DDIA-027.md; early-release provenance in adjacent notes. */
const signal = {
    slug: 'ddia-required-stream-replay-exceeds-available-broker-retention',
    name: 'Required Stream Replay Exceeds Available Broker Retention',
    summary:
        'A critical event consumer must replay after supported outages or rebuilding state, but retained log segments expire before the oldest needed offset can be recovered.',
    source: 'ai',
    category: 'RLB',
    areas: ['data-pipelines', 'backend'],
    problem:
        "A consumer derives required durable state from an append-only topic, but its expected recovery, backfill or maximum downtime can exceed the topic's size/time retention. Once old segments are deleted, the persisted consumer offset no longer identifies replayable messages and the supposedly rebuildable state has an irrecoverable gap.",
    consequences:
        '- A restarting consumer can silently skip required changes or rebuild a permanently incomplete materialized view.\n- Disaster recovery and new consumer provisioning can fail after long but contractually supported outages.',
    detection:
        "- Trace the consumer's authoritative recovery procedure: full replay, consistent snapshot plus later events, compacted latest-state log, or archive. Determine the oldest required source position and compare its age and byte volume with actual topic retention, observed peak rates, consumer lag and recovery-time commitments.\n- Simulate an outage or a new consumer starting after retention truncation; inspect offset-out-of-range handling and verify that recovery fails visibly or reconstructs complete required state rather than silently seeking to the newest offset.\n- Distinguish a **compacted latest-state topic** from an immutable domain-event history: compaction can rebuild current key values when its key/delete semantics are sufficient, but it cannot recover every historical event or audit transition (DDIA-028). Verify snapshot offsets, deletion tombstone retention and uninterrupted replay across the snapshot/log boundary.\n- Do not flag short broker retention when a proven authoritative snapshot or tiered archive covers the full supported recovery horizon.",
    remediation:
        '- Align log/archival retention with maximum supported lag or provide a verified consistent snapshot, compaction or long-term archive from which replay can resume.\n- Alert on time-to-retention-exhaustion rather than raw lag alone; make out-of-range offsets fail safely and require deliberate reconstruction.',
    exceptions:
        '- Best-effort telemetry streams may explicitly tolerate some dropped events.\n- A consumer that can be rebuilt from authoritative snapshots and a retained incremental log may not need full history.',
    supportingPublications: ['designing-data-intensive-applications'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['designing-data-intensive-applications'] as const satisfies readonly SignalSetSlug[];
export default signal;
