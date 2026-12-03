import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/designing-data-intensive-applications/DDIA-010.md; early-release provenance in adjacent notes. */
const signal = {
    slug: 'ddia-replica-conflict-merge-resurrects-deleted-entities',
    name: 'Replica Conflict Merge Resurrects Deleted Entities',
    summary:
        'A delete is represented only by absence or an unversioned removal so stale replica state can reintroduce an entity during reconciliation.',
    source: 'ai',
    category: 'CRS',
    areas: ['database', 'data-pipelines'],
    problem:
        'Replicas or offline clients merge state after independent writes. One replica deletes an item, but another retains an older version. If the system cannot distinguish _deleted after version V_ from _never seen_, the older replica can re-add the item when its state is merged.',
    consequences:
        '- Deleted or revoked data appears again after synchronization, potentially violating user expectations and retention requirements.\n- Repeated merges may oscillate state or make deletion semantics dependent on replica order.',
    detection:
        '- Inspect deletion propagation, anti-entropy, sibling merge functions, version vectors and retention/tombstone cleanup policies in multi-writer or eventually consistent stores.\n- Reproduce delete on one replica while another is offline; reconnect out of order and inspect whether a stale surviving value reappears.\n- Separate database-managed deletion semantics from custom application conflict resolution; do not presume the database has this flaw without inspecting its guarantees and config.',
    remediation:
        '- Represent deletion with a causally ordered tombstone, versioned remove operation or an equivalent supported set/merge design; retain deletion evidence through the relevant reconciliation horizon.\n- Define when tombstones may be garbage-collected, taking offline clients and legal erasure requirements into account; test delayed replay and resurrection scenarios.',
    exceptions:
        '- Strongly consistent deletion operations or a backend with verified anti-entropy/tombstone handling may already prevent this problem.\n- Where the data are intentionally append-only or state is not replicated across independently writable copies, this mechanism is not applicable.',
    supportingPublications: ['designing-data-intensive-applications'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['designing-data-intensive-applications'] as const satisfies readonly SignalSetSlug[];
export default signal;
