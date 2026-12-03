import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/api/API-002.md; source document remains immutable. */
const signal = {
    slug: 'unstable-pagination-ordering',
    name: 'Unstable Pagination Ordering',
    summary: 'Pagination relies on non-unique or mutable ordering, causing skipped or repeated results across pages.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['api', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A collection is paginated by offset or cursor against records ordered only by a non-unique field, or uses an anchor that changes between calls. Concurrent inserts/deletes reveal missing or duplicated items.',
    consequences:
        '- Clients cannot reliably traverse or synchronize the collection.\n- Batch consumers may silently miss records or process duplicates.',
    detection:
        '- Trace ORDER BY, tie-breakers and cursor computation; test equal sort-field values and concurrent inserts/deletes between pages.\n- Confirm whether the API promises a stable traversal or only best-effort browsing.\n- Do not require cursor-based pagination for every small stable dataset; evaluate real cardinality and consistency requirements.',
    remediation:
        '- Use a deterministic total order, commonly a unique tie-breaker, and appropriate keyset/cursor semantics or snapshots when needed.\n- Document weak consistency where exact-once traversal is not guaranteed.',
    exceptions: '- Best-effort user interfaces over mostly static lists can legitimately tolerate page drift.',
    supportingPublications: ['zalando-restful-api-guidelines'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-zalando'] as const satisfies readonly SignalSetSlug[];
export default signal;
