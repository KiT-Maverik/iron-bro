import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Typed editorial review of signals/api/API-023.md; no database-generated identities. */
const signal = {
    slug: 'expensive-api-representation-computed-for-lightweight-reads',
    name: 'Expensive API Representation Computed for Lightweight Reads',
    summary:
        'A hot list or get endpoint eagerly computes costly optional details even when callers need only a basic representation.',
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
        'An API computes or fetches expensive derived fields, large nested relationships, remote enrichments or media content for every item, even though ordinary list/search consumers need only small metadata and the contract supports or could justify a reduced view.',
    consequences:
        '- Endpoint latency and dependency load scale with data that clients do not use.\n- Adding one expensive detail field degrades broad callers unexpectedly.',
    detection:
        '- Trace computation and upstream calls required to build the response. Compare fields used by real clients with which derived fields are computed even when a light/basic view or field selection is requested.\n- Profile representative list sizes and expensive enrichments. Verify whether the API has a promised view/read-mask contract that is ignored, or a stable workload that would materially benefit from a separate representation.\n- Do not flag a full representation by default on a small fixed dataset without demonstrated complexity or requirements.\n\n**Materiality and applicability gate:** First establish the promised representation contract or demonstrated client usage. Identify at least one expensive field or enrichment that is computed on routine requests despite being omitted by an advertised mask/basic view, or whose cost materially degrades a documented lightweight workload. Verify request cardinality, number of unnecessary upstream calls and latency/cost with a representative test or trace. A full resource by default is not automatically wrong, and an optional field cannot be omitted silently where the contract requires it. When caching the same unchanged full response is the only issue, prefer PERF-002.',
    remediation:
        '- Honor read masks, view modes or documented selective embedding, and defer expensive computed/remote enrichments until explicitly requested.\n- Use bounded batching/caching where it helps without changing required output semantics or introducing N+1 fetches.',
    exceptions:
        '- A bounded endpoint returning a documented complete resource may be simpler and cheaper than multiple representations; intentional precomputed/cached fields may have negligible cost.',
    supportingPublications: ['google-aip-157', 'zalando-restful-api-guidelines'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-google', 'company-zalando'] as const satisfies readonly SignalSetSlug[];
export default signal;
