import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/tanstack-query/FE-TQ-002.md; original source remains immutable. */
const signal = {
    "slug": "frontend-tanstack-query-tanstack-query-placeholder-persisted-as-authoritative-initial-data",
    "name": "TanStack Query Placeholder Persisted as Authoritative Initial Data",
    "summary": "Partial or placeholder data is persisted through initialData and treated as authoritative query cache content.",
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
    "problem": "A query supplies skeleton, preview, partial or guessed content through initialData even though it is not an authoritative representation of the requested resource. Unlike placeholderData, initialData persists to the shared query cache and participates in cache freshness semantics. With a configured staleTime this can delay fetching the actual resource.",
    "consequences": "Components outside the initial view may consume incomplete placeholder values as real cached data. The UI can treat missing fields as authoritative or display old preview content while a query appears fresh. Bugs differ by navigation order, cache warmth and staleTime.",
    "detection": "Follow the provenance and completeness of values passed to initialData and identify whether they are safe to treat as actual cached query data. Inspect staleTime/initialDataUpdatedAt and whether a true fetch occurs after mounting, including when other components subscribe. Verify a wrong or delayed result; initialData is not defective when it contains a legitimate prefetched or server-hydrated snapshot.",
    "remediation": "Use placeholderData for non-authoritative preview-only data; keep true preloaded records in initialData or seed the cache explicitly with correct freshness metadata. When hydrating an older but complete snapshot, set initialDataUpdatedAt as appropriate and choose an intentional staleTime. Test warm/cold cache transitions and ensure no part of the app assumes the placeholder is a complete record.",
    "exceptions": "Complete server-fetched or previously cached data may intentionally initialize a query. Placeholder data can also be useful but is not always the correct choice when genuinely authoritative state is available. Check the configured TanStack Query version and adapter behavior.",
    "supportingPublications": [
        "tanstack-query-latest-docs-framework-react-guides-initial-query-data",
        "tanstack-query-latest-docs-framework-react-guides-placeholder-query-data",
        "tkdodo-blog-placeholder-and-initial-data-in-react-query"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
