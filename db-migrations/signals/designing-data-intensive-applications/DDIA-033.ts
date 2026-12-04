import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/designing-data-intensive-applications/DDIA-033.md; early-release provenance in adjacent notes. */
const signal = {
    slug: 'ddia-required-personal-data-erasure-cannot-reach-immutable-event-copies',
    name: 'Required Personal-Data Erasure Cannot Reach Immutable Event Copies',
    summary:
        'An event-driven system must erase specified personal data but stores accessible copies in append-only topics, snapshots or backups with no effective erasure or bounded-retention path.',
    source: 'ai',
    category: 'SEC',
    areas: ['data-pipelines'],
    problem:
        'A verified application retention or erasure requirement applies to personal or confidential fields that appear in immutable event logs, changelogs, compacted streams, materialized views or their backups. The architecture supports only appending a new deletion event or deleting the primary database row; older copies remain retrievable or replayable beyond the allowed scope.',
    consequences:
        '- A deletion request or data-retention policy cannot be enforced across all recoverable copies.\n- A later replay can reintroduce information that was removed from the application-facing state.',
    detection:
        '- Establish the actual erasure/retention requirement and enumerate sensitive fields flowing into event payloads, topics, snapshots, replicas, exports and backups.\n- Trace the deletion lifecycle through storage compaction, archive lifecycle, derived views and recovery/replay; check whether previous values remain accessible to actors covered by the requirement.\n- Distinguish this from SE-023, which concerns **unnecessary sensitive data published in broad event payloads**. This signal applies even when the original sensitive event was justified but required erasure cannot be enforced.',
    remediation:
        '- Minimize sensitive event content and keep erasable attributes in a separately governed store where feasible. Use documented deletion/retention controls for topics, snapshots, derived indexes, exports and backups, or cryptographic erasure only when the encryption-key granularity allows **the required subject or data scope** to be erased without destroying unrelated records.\n- Propagate erase markers or a durable erasure registry through downstream projections. Define what happens when an older backup is restored: the recovery procedure must reapply applicable erasures before exposing restored or replayed data.\n- Test deletion, delayed consumer replay, archival lookup and backup restore against the actual retention/erasure obligation. Verify effective key destruction and inaccessible residual copies when relying on cryptographic erasure.',
    exceptions:
        '- Some systems intentionally preserve immutable audit records under explicit, overriding retention obligations; determine which records and actors legitimately qualify.\n- Encryption, tightly controlled archival and finite retention may satisfy an actual requirement without destructive rewriting of every log segment; do not assume one legal obligation applies universally.',
    supportingPublications: ['designing-data-intensive-applications'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['designing-data-intensive-applications'] as const satisfies readonly SignalSetSlug[];
export default signal;
