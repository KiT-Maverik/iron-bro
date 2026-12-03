import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Edited and classified from signals/api/API-011.md; frozen source remains intact. */
const signal = {
    slug: 'filtering-applied-after-pagination',
    name: 'Filtering Applied After Pagination',
    summary:
        'A list API slices the full collection into pages before applying its requested filter, producing incorrect results and traversal.',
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
        'A collection query applies LIMIT/OFFSET or a page cursor first, then filters or orders only the selected records. Returned pages do not represent the filtered collection defined by the API contract.',
    consequences:
        '- A page can be empty even when matching results remain elsewhere.\n- Totals, next-page tokens and ordering no longer reflect the requested filter.',
    detection:
        '- Trace effective execution order from API parameters to SQL/ORM/application pipeline and verify predicates are applied before pagination over the intended collection.\n- Test a mixed dataset where qualifying records fall outside the first unfiltered page; compare returned items and continuation semantics with the documented contract.\n- Consider deliberate post-processing for privacy or presentation that does not change the promised result set.',
    remediation:
        '- Apply authorized filtering and stable ordering to the complete logical query before pagination, using database-side predicates when practical.\n- Recompute continuation tokens and totals over the filtered set rather than a pre-filtered slice.',
    exceptions:
        '- Deliberate sampling or sparse page semantics can allow post-page filtering if explicitly documented and understood by clients.',
    supportingPublications: ['google-aip-132', 'google-aip-160'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
