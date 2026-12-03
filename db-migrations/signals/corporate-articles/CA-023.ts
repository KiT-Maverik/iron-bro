import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/corporate-articles/CA-023.md; see adjacent provenance notes. */
const signal = {
    slug: 'corporate-removal-of-serialization-stable-identifiers',
    name: 'Removal of Serialization-Stable Identifiers',
    summary:
        'Enum members or numeric/string IDs that participate in persisted or wire formats are removed or renumbered despite compatibility obligations.',
    source: 'ai',
    category: 'CRS',
    areas: ['types'],
    problem:
        'A refactor treats an enum value as dead because it is deprecated or has no active source references. The value is still encoded in stored records, events, wire formats, caches or external contracts; removing or reusing it breaks round-trip compatibility or misinterprets old payloads.',
    consequences:
        '- Previously stored values may decode incorrectly or become unrecognized.\n- Cross-version services can disagree about the meaning of an identifier without compile errors.',
    detection:
        '- Trace changed enum/string/numeric IDs from declarations to wire formats, persisted records, events, caches, analytics and downstream decoders; determine whether their identity is contractually stable.\n- Compare the serialized values before and after the diff, including numeric renumbering and reassignment of retired IDs. Test decoding historical fixtures and mixed-version messages where supported.\n- Report only a breach of a real append-only or compatibility invariant. An unreferenced local-only enum member may be safely removed.',
    remediation:
        '- Keep stable wire IDs reserved and preserve compatible decoders, or run a documented complete migration with consumer impact review.\n- Enforce append-only value checks and compatibility fixtures for persisted formats where required.',
    exceptions:
        '- Locally scoped non-serialized enums can legitimately remove obsolete values.\n- A versioned closed-world migration can reuse an identifier only if old payloads are no longer reachable under a proven invariant.',
    supportingPublications: [
        'article-fb-developer-tools-how-meta-used-ai-to-map-tribal-knowledge-in-large-scale-data-pipelines',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-meta'] as const satisfies readonly SignalSetSlug[];
export default signal;
