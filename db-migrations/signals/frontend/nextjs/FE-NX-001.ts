import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/nextjs/FE-NX-001.md; citation slugs are agent candidates until the integrator accepts them. */
const signal = {
    "slug": "frontend-nextjs-next-js-server-render-creates-avoidable-sequential-fetch-waterfall",
    "name": "Next.js Server Render Creates Avoidable Sequential Fetch Waterfall",
    "summary": "Independent requests during Next.js server rendering are serialized into a performance waterfall.",
    "source": "ai",
    "category": "PRF",
    "areas": [
        "frontend"
    ],
    "architectureStyles": [],
    "languages": [
        "javascript",
        "typescript"
    ],
    "frameworks": [
        "nextjs"
    ],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "problem": "Independent data requests during a server-rendered route are awaited sequentially or nested across parent/child components, so the next request cannot start until the previous one completes. Some Next.js data flows genuinely require the result of an earlier request; the smell is serializing *independent* work, not sequential fetching itself.",
    "consequences": "Route/server render latency approximates the sum of unrelated request latencies rather than their critical-path maximum. Suspense boundaries can also delay useful content if a slow dependency holds up the entire tree.",
    "detection": "Trace data dependencies across route, layout, Server Components and data-access helpers. Identify which requests share no required input or authorization precondition. Inspect server logs/traces or a network waterfall under realistic latency and quantify delayed starts. Distinguish intentional transaction ordering, rate limiting or dependent queries from accidental awaits in series. Check whether streaming and parallel rendering already mitigate the critical path.",
    "remediation": "Start independent promises eagerly and await them together, or split independent subtrees behind appropriate Suspense/streaming boundaries. Preserve authentication/tenant checks, error handling and rate limits; remember Promise.all rejects when a member rejects, so choose fallback behavior deliberately. Verify backend load and user-visible timing rather than claiming all parallelism is faster.",
    "exceptions": "When request B needs A's result or must observe A's side effects, sequential ordering is correct. Backends with strict concurrency quotas or expensive unbounded fan-out may need controlled parallelism. Small paths with negligible latency may not justify added complexity.",
    "supportingPublications": [
        "nextjs-docs-app-getting-started-fetching-data",
        "nextjs-learn-dashboard-app-fetching-data"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
