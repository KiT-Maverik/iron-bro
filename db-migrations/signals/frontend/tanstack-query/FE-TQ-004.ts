import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/tanstack-query/FE-TQ-004.md; original source remains immutable. */
const signal = {
    "slug": "frontend-tanstack-query-concurrent-optimistic-mutations-overwrite-each-other",
    "name": "Concurrent Optimistic Mutations Overwrite Each Other",
    "summary": "Background refetch or overlapping mutation invalidation overwrites an active optimistic update before all related mutations settle.",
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
    "problem": "A query cache is updated optimistically for an in-flight mutation while a previous or concurrent invalidation/refetch can still publish older server data. Even if a mutation cancels outstanding queries in onMutate, completion of another concurrent mutation may invalidate and start a refetch while the later mutation remains pending. That response replaces the optimistic state, making the UI temporarily revert despite the latest user's action.",
    "consequences": "Toggles, counters and lists flicker backward or show an older value, then jump forward again after another mutation settles. Concurrent operations can appear lost, and rollback logic may accidentally overwrite unrelated optimistic changes when the cached snapshot is stale.",
    "detection": "Reproduce two overlapping mutations of the same cache data under controlled server latency, with one mutation settling and invalidating before the other. Track onMutate, query cancellation, setQueryData, onSettled and invalidateQueries timing; record the cache snapshots and rendered values. Establish that a stale refetch overwrites an active optimistic change. FE-TQ-001 is query identity, not this interleaving; FE-TQ-003 is rendering an error on failed background refetch. A single mutation with correct cancellation is not evidence of this issue.",
    "remediation": "Cancel conflicting in-flight queries before applying an optimistic cache update when appropriate, and scope invalidation so an earlier mutation cannot refresh away still-pending related optimistic writes. For TanStack Query v5, one approach is `await queryClient.cancelQueries({ queryKey })` before `setQueryData` in `onMutate`, then invalidate in `onSettled` only when `queryClient.isMutating({ mutationKey }) === 1` for the relevant mutation group: the currently settling mutation is still counted at that point. Use consistent scoped query/mutation keys; do not delay unrelated invalidations. A rollback that blindly restores an earlier full-cache snapshot can erase a later optimistic write, so use a scoped inverse update, careful reconciliation or a refetch when conflicts exist. If writes can reach the server out of order, use the application's version/ordering contract rather than assuming cache invalidation alone resolves server-side concurrency. Reconcile definitive server responses, provide correct rollback on error and test rapid repeated interactions with adverse ordering.",
    "exceptions": "If optimistic updates are not enabled, or each mutation touches disjoint query entries, this race may not occur. Some applications intentionally show server-confirmed data rather than optimistic state. Cancellation and invalidation semantics vary by TanStack Query version and query configuration; verify actual behavior before changing code.",
    "supportingPublications": [
        "tkdodo-blog-concurrent-optimistic-updates-in-react-query",
        "tanstack-query-latest-docs-framework-react-guides-optimistic-updates"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
