import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Curated from signals/frontend/FE-006.md; cited article candidates require integration acceptance. */
const signal = {
    "slug": "frontend-premature-memoization",
    "name": "Premature Memoization",
    "summary": "Memoization is added mechanically without demonstrated need or benefit.",
    "source": "ai",
    "category": "MNT",
    "areas": [
        "frontend"
    ],
    "architectureStyles": [],
    "languages": [],
    "frameworks": [],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "problem": "A component wraps cheap calculations in `useMemo`, every event handler in `useCallback`, or uncomplicated children in `memo` without meaningful cost or reference-stability rationale. The added caching and dependency bookkeeping distract from expensive computation or DOM work that may be the actual bottleneck.",
    "consequences": "The code becomes harder to reason about and cache invalidation can erase the expected benefit. Wrong dependency arrays introduce stale results or closures. Optimizing harmless rerenders may leave slow individual renders or DOM commits unresolved.",
    "detection": "Identify which work is avoided and whether it is costly or has a referential identity contract. Inspect downstream effects: is the child memoized, does a hook or external library require stable references, and are dependencies stable? For performance claims use representative profiling, distinguishing a slow render from a frequent cheap render. Do not flag memoization simply for lacking a measured benchmark when a documented stable-reference contract exists.\n\nFor data-fetching hooks, inspect the library's own notification rules before prescribing memoization: TanStack Query tracks which query-result properties a component reads, and object rest destructuring can defeat that optimization. That *library-specific syntax* is also covered by the TanStack Query ESLint rule `@tanstack/query/no-rest-destructuring`; treat it as tooling evidence, not an extra general signal about `useMemo`.",
    "remediation": "Find the real bottleneck first, whether algorithmic, component boundaries, state ownership, or DOM layout. Remove wrappers that add indirection without benefit. Retain memoization for expensive derived calculations, prop reference stability with verified impact, or an intentional API contract, with correct dependencies and tests.",
    "exceptions": "Measured performance gains, known library contracts and intentionally stable dependencies justify memoization. Tooling/compiler support varies by project and version; do not enforce a blanket removal rule.\n\nDo not assume adding React memo() fixes a component rerendering because it subscribed to too many query-result properties. Query-library tracked-property behavior and compiler optimizations vary by version and configuration.",
    "supportingPublications": [
        "react-learn-you-might-not-need-an-effect",
        "kentcdodds-blog-fix-the-slow-render-before-you-fix-the-re-render",
        "tanstack-query-docs-framework-react-guides-render-optimizations"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
