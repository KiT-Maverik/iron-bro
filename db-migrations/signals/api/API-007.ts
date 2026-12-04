import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Edited and classified from signals/api/API-007.md; frozen source remains intact. */
const signal = {
    slug: 'public-pagination-token-encodes-contractual-internals',
    name: 'Public Pagination Token Encodes Contractual Internals',
    summary: 'A public cursor leaks inspectable implementation fields that clients can begin depending on.',
    source: 'ai',
    category: SignalCategoryCode.MNT,
    areas: ['api', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Continuation tokens expose parsable offsets, database keys or serialization details as part of an otherwise opaque API contract. Consumers decode and reconstruct these instead of treating them as server-issued continuation state.',
    consequences:
        '- Database or ordering changes become accidental public breaking changes.\n- Token forging or misuse can cause incorrect pagination when validation is weak.',
    detection:
        '- Inspect token format, API documentation and consumer code for parsing/constructing cursors.\n- Verify whether token internals are explicitly part of the public protocol; distinguish confidentiality from opacity (base64 encoding alone is not an access-control mechanism).\n- Confirm a tangible evolution/correctness risk before requiring redesign.',
    remediation:
        '- Specify opaque, URL-safe continuation tokens with versioning and validation; do not use cursors as authorization grants.\n- Permit internal token evolution without requiring clients to understand implementation fields.',
    exceptions:
        '- An intentionally specified public keyset cursor can be appropriate when its fields are a stable supported API contract.',
    supportingPublications: ['google-aip-158'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
