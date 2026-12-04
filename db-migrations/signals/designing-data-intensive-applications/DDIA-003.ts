import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/designing-data-intensive-applications/DDIA-003.md; early-release provenance in adjacent notes. */
const signal = {
    slug: 'ddia-mutable-document-aggregate-causes-disproportionate-data-access',
    name: 'Mutable Document Aggregate Causes Disproportionate Data Access',
    summary:
        'A frequently used document embeds a large mutable collection so small field reads or updates require disproportionate payload transfer, decoding or rewrite work.',
    source: 'ai',
    category: 'PRF',
    areas: ['database'],
    problem:
        'An application models an ever-growing collection of independently accessed or updated child items inside one persisted document. Its hot operations routinely need a small subset, yet the effective database/client access path repeatedly loads or rewrites the aggregate; the expected locality benefit of document storage does not match the actual access pattern.',
    consequences:
        '- Hot paths incur avoidable network transfer, serialization, memory pressure or storage-write amplification.\n- Contention and retries can increase when unrelated updates target a single large document.',
    detection:
        '- Identify aggregate/document schemas, typical sizes and growth bounds; inspect projection usage, partial-update APIs and underlying storage semantics before assuming a full rewrite.\n- Trace real reads and writes: do individual children have independent query/update lifecycles, and does a narrow operation decode, transfer or rewrite the whole aggregate?\n- Check query plans, payload sizes or profiling evidence where available. Document-like trees commonly loaded as a whole are appropriate, and modern databases can support efficient indexed projections and partial mutation.',
    remediation:
        '- Align aggregate boundaries with actual access/update units; consider child records, references, bounded subdocuments, projections or specialized indexes when the workload justifies them.\n- Use supported field-level operations rather than application-side read-modify-write of entire documents; benchmark costs and preserve required atomicity during any split.',
    exceptions:
        '- A bounded, mostly immutable document consumed as a whole can be ideal.\n- Database-native partial updates, compression and efficient projection may eliminate the suspected cost; large JSON size alone is insufficient evidence.',
    supportingPublications: ['designing-data-intensive-applications'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['designing-data-intensive-applications'] as const satisfies readonly SignalSetSlug[];
export default signal;
