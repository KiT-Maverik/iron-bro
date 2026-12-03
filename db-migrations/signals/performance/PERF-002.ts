import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/performance/PERF-002.md; source ID PERF-002. */
const signal = {
    slug: 'unchanged-shared-content-recomputed-on-every-request',
    name: 'Unchanged Shared Content Recomputed on Every Request',
    summary:
        'Expensive rendering or transformation runs repeatedly for content unchanged across many requests and viewers.',
    source: 'ai',
    category: SignalCategoryCode.PRF,
    areas: ['backend', 'frontend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A high-traffic request path recomputes or renders shared content on every call even though its source data changes much less often than it is served. Dynamic generation involves avoidable database work, string processing, format conversion or complex template rendering despite nearly identical output.',
    consequences:
        '- Repeated CPU, allocation and database work reduces throughput and increases tail latency, including cold-load or peak intervals.\n- Unnecessary personalization/session creation or cache warming may magnify the costs across instances.',
    detection:
        '- Trace generation of a candidate shared output and identify actual input dependencies, update cadence, request frequency and measured or plausible processing cost.\n- Compare a sample of outputs across viewers and time. Establish which pieces vary by identity, locale, authorization, time or freshness constraints before calling the work invariant.\n- Check whether suitable CDN, framework/edge caching, precomputed asset generation, incremental render or static/streamed output already prevents repeated computation.',
    remediation:
        '- Where justified by measured request-to-change ratio, move expensive computation to data-change, publication or build events, store reusable results and serve them using proper cache keys and invalidation.\n- Keep only necessary personalized or freshness-sensitive portions dynamic, and verify correctness and security under changes.',
    exceptions:
        '- Fast cheap calculations, individualized data, strict real-time correctness or highly volatile content may favor runtime rendering. A precompute pipeline with costly invalidations may be a worse trade-off.',
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
