import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/nextjs/FE-NX-003.md; citation slugs are agent candidates until the integrator accepts them. */
const signal = {
    "slug": "frontend-nextjs-next-js-mutation-leaves-cached-views-stale-without-revalidation",
    "name": "Next.js Mutation Leaves Cached Views Stale Without Revalidation",
    "summary": "A successful server mutation changes the source of truth but dependent cached Next.js data or UI remains stale because its revalidation path is missing or mismatched.",
    "source": "ai",
    "category": "CRS",
    "areas": [
        "frontend",
        "backend"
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
    "problem": "A Server Action or Route Handler successfully updates a record or collection, but consumers render a cached fetch, cached component or route payload whose cache keys/tags/paths are not invalidated or refreshed. The user expects to see the mutation, yet the app keeps serving an older snapshot under its actual caching policy. Next.js caching and revalidation APIs have changed across major versions; a post-mutation revalidation requirement must be proven from the app's *effective cache behavior*.",
    "consequences": "Saved changes appear missing, navigation shows pre-mutation data, and users may retry operations unnecessarily. Some mutations are correct in the database while dependent cache entries remain stale until expiry or next regeneration.",
    "detection": "Trace the affected data source, fetch or cache boundary, revalidation tags/paths and mutation action from write to next read. Reproduce a successful write followed by navigation or refresh in the actual deployed Next.js version. Inspect whether fetch is cached at all: modern versions do not share every Next.js 14 default. Verify that existing refresh or revalidate calls target the *actual* cache entry and provide the required immediacy. FE-TQ-001 covers TanStack Query client cache; do not conflate it with Next.js server/route caching.",
    "remediation": "When caching genuinely applies, invalidate or update the appropriate cache entries after the mutation with the API matching the installed Next.js version and desired consistency. In supported Next.js 16 Server Actions, `updateTag` expires the tagged entry for read-your-own-writes semantics; it cannot be called from a Route Handler. `revalidateTag(tag, 'max')` instead follows stale-while-revalidate semantics and may serve an older value while refreshing. Use `revalidatePath` for the relevant path when appropriate; an invalidation triggered in a Route Handler does not necessarily immediately clear a previously cached client Router Cache entry. Verify the installed version's APIs and whether the caller needs an explicit client refresh or a stronger consistency contract. Where data is deliberately uncached, update/refresh client UI only as needed rather than introducing pointless revalidation. Test the expected post-write visibility.",
    "exceptions": "Uncached/dynamic reads already returning fresh data need no invalidation. Deliberate eventual consistency or offline workflows may show stale snapshots with appropriate user messaging. Version-incompatible methods and assumptions from a January 2024 article must never be applied blindly.",
    "supportingPublications": [
        "nextjs-docs-app-getting-started-revalidating",
        "nextjs-docs-app-api-reference-functions-updatetag",
        "vercel-blog-common-mistakes-with-the-next-js-app-router-and-how-to-fix-them"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ["company-vercel"];
export default signal;
