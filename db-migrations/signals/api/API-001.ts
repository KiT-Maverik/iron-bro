import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/api/API-001.md; source document remains immutable. */
const signal = {
    slug: 'unbounded-collection-api-response',
    name: 'Unbounded Collection API Response',
    summary:
        'A potentially growing collection endpoint lacks an effective response-size boundary or pagination contract.',
    source: 'ai',
    category: SignalCategoryCode.PRF,
    areas: ['api', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'An endpoint returns all matching resources without a page size, cursor or justified bounded guarantee. Growth eventually makes a formerly small response slow, expensive or impossible to consume.',
    consequences:
        '- Excessive server load, client memory use and response latency.\n- Introducing pagination later can break clients that expected full results in one call.',
    detection:
        '- Inspect actual endpoint contract and response query, plus cardinality expectations and consumer usage.\n- Test requests without explicit limits and with large result sets; check whether a global gateway/handler cap exists.\n- Distinguish purposely bounded lookup collections, export endpoints and stream-oriented APIs.\n\n**Growth and boundedness check:** Show that the collection can grow beyond a documented or technically enforced finite maximum, including tenant/scope filters and gateway caps. Exercise absent and excessive limit requests and estimate server, network and client resource impact at a representative realistic cardinality; preserve an actual small fixed-enumeration exception. A syntactically unlimited endpoint is a strong design risk when unbounded tenant-owned data can accumulate, but a bounded administrative export or explicit streaming contract is not equivalent to an ordinary paginated listing. Record size/load evidence or the unbounded-growth mechanism rather than prescribing pagination from syntax alone.',
    remediation:
        '- Specify and enforce default and maximum page sizes with continuation semantics or an explicit bounded streaming/export alternative.\n- Keep paging state and ordering coherent across client requests; document whether result totals are estimates.',
    exceptions: '- Tiny fixed enumerations and explicit bulk-export jobs need not expose conventional pagination.',
    supportingPublications: ['google-aip-158', 'zalando-restful-api-guidelines', 'google-aip-132', 'release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'company-google',
    'company-zalando',
    'release-it-1e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
