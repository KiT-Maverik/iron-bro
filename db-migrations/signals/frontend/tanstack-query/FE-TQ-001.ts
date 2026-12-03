import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/tanstack-query/FE-TQ-001.md; original source remains immutable. */
const signal = {
    "slug": "frontend-tanstack-query-tanstack-query-cache-key-omits-or-misidentifies-request-inputs",
    "name": "TanStack Query Cache Key Omits or Misidentifies Request Inputs",
    "summary": "A TanStack Query key does not identify all request-shaping inputs or uses inconsistent ID representations, creating incorrect cache reads or invalidations.",
    "source": "ai",
    "category": "CRS",
    "areas": [
        "frontend"
    ],
    "architectureStyles": [],
    "languages": [
        "javascript",
        "typescript"
    ],
    "frameworks": [
        "agnostic"
    ],
    "runtimes": [],
    "ecosystems": [],
    "tools": [
        "tanstack-query"
    ],
    "agentEnvironments": [],
    "problem": "A query function reads an identifier, filter, pagination cursor, tenant or other input that determines the fetched result, but the query key does not contain its distinguishing value. A related error uses semantically identical request IDs with different key representations (for example number 1 versus string '1'), so invalidation or setQueryData targets a different cache entry. Query keys identify data, not only re-render triggers.",
    "consequences": "Different remote resources can share one cache identity, producing wrong or stale records, surprising navigation behavior and accidental reuse across users or scopes. Conversely, inconsistent key types create duplicate caches and make mutation updates/invalidation silently miss the intended query.",
    "detection": "For each representative query, trace the queryFn inputs, URL/search parameters, authentication or tenant boundaries, and the complete queryKey. Reproduce a change of one data-determining input and inspect query entries via TanStack Query Devtools. Separately inspect setQueryData, invalidateQueries and their key factories for consistent types. Confirm observable cache collisions or targeted updates failing, not merely an unusual key naming convention. Distinguish authorization isolation from caching; a cache key is not a security boundary.",
    "remediation": "Encode every input that changes the remote result in a stable serializable key shape and use consistent type normalization or query-key factories across reads, writes and invalidation. Consider separating query scopes when users or tenants change and clearing sensitive caches at auth boundaries. Test switching records and filters, back navigation, cache updates and invalidation. Avoid random keys that sacrifice caching.",
    "exceptions": "Inputs that do not affect the fetched result need not be in the key. Different parameters may intentionally share one canonical result. Dynamic values handled entirely by a higher-level cache adapter may already be encoded; inspect that adapter rather than judging the local call alone.",
    "supportingPublications": [
        "tanstack-query-latest-docs-framework-react-guides-query-keys",
        "tkdodo-blog-react-query-fa-qs"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
