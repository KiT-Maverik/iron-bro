import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/performance/PERF-003.md; source ID PERF-003. */
const signal = {
    slug: 'per-item-remote-calls-create-chatty-high-latency-api',
    name: 'Per-Item Remote Calls Create Chatty High-Latency API',
    summary:
        "A consumer retrieves a collection remotely, then makes further network calls for each item's properties instead of using a coherent batch operation.",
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
        'A remote API mimics fine-grained in-process object access: a caller fetches a list, then performs one or more network round trips per element or property for the same screen or operation. Call count scales with collection size and each trip incurs latency independent of useful computation.',
    consequences:
        '- A path that performs well over a local network becomes unusable across regions or high-latency links; request handlers remain occupied longer.\n- Added round trips increase network overhead and amplify partial-failure handling complexity.',
    detection:
        "- **Batch-join variant (Kleppmann, Chapter 10):** In a high-volume ETL or log enrichment job, count remote service/database lookups per input event; repeated per-record network queries may overwhelm the lookup service and make results depend on data changing during the job. Consider snapshotting the lookup dataset and performing a local partitioned or broadcast join when input size and consistency requirements justify it. This is distinct from DB-001 when the issue is a database SQL N+1 query on one request.\n\n- Trace one complete user operation across process boundaries. Count wire-level calls as item count increases, distinguishing local method invocations from actual RPCs.\n- Measure representative round-trip latency and the number of sequential versus parallel calls, payload sizes and existing batching/caching; identify a feasible response shape that supplies the consumer's needed data.\n- Do not double-report DB-001 (N+1 SQL queries) when the observed root cause is database round trips; this signal specifically requires a remote service boundary and consumer-level API chattiness.",
    remediation:
        '- Offer a bounded batch or purpose-built summary endpoint returning needed fields in one/few calls, or pipeline/batch requests when supported; avoid dumping entire entities to solve the problem.\n- Preserve pagination, authorization and payload-size safeguards; confirm improved end-to-end latency over realistic links.',
    exceptions:
        '- Tiny bounded collections, intentionally independent cacheable calls, streaming interfaces or parallel operations with measured acceptable latency may not justify a new endpoint.',
    supportingPublications: ['designing-data-intensive-applications', 'release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'designing-data-intensive-applications',
    'release-it-1e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
