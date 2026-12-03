import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/ssr/FE-SSR-001.md; original source remains immutable. */
const signal = {
    "slug": "frontend-ssr-server-and-initial-client-trees-diverge-during-hydration",
    "name": "Server and Initial Client Trees Diverge During Hydration",
    "summary": "Server-rendered markup differs from the initial client tree, causing hydration mismatch or client rerendering.",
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
        "react",
        "nextjs",
        "angular",
        "vue"
    ],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "problem": "A server-rendered UI is not structurally or textually equivalent to the client's first hydration render. Divergence can result from render-time Date/random values, locale/timezone drift, browser-only conditional branches, invalid HTML nesting, third-party DOM edits before hydration or imperatively inserted nodes that Angular/React does not expect.",
    "consequences": "Hydration warnings/errors, lost interactive state, repeated client-side rerendering, abandoned server DOM, visual flicker and inconsistent content may appear. Angular can report hydration node mismatch errors when expected DOM structure is absent; React/Next.js and Vue have related but distinct diagnostics.",
    "detection": "Confirm SSR/hydration is enabled. Compare server HTML to the *first* client render and DOM immediately before hydration, with representative timezone/locale/browser conditions. In Vue, also inspect SSR state serialization and invalid HTML that the browser reparses before Vue hydrates it. Inspect render-time nondeterminism, browser API branching, illegal markup, scripts and direct DOM mutations. Distinguish a real mismatch from an intentionally post-hydration Effect update. FE-NG-008 covers untrusted imperative DOM *security sinks*; use this signal for SSR tree identity errors even when content is trusted.",
    "remediation": "Ensure deterministic initial markup and valid nesting, serialize consistent initial data, and defer browser-dependent behavior until after hydration through the framework's lifecycle/effects when appropriate. Replace pre-hydration DOM mutation with framework-owned rendering; isolate third-party integrations. Use framework escape hatches such as no-SSR islands, Angular `ngSkipHydration`, React `suppressHydrationWarning` or Vue 3.5+ `data-allow-mismatch` only for narrow, justified cases after understanding their differing behavior; do not mask mismatches indiscriminately.",
    "exceptions": "Apps without SSR or hydration cannot exhibit this failure. Deliberately client-only islands are valid when their HTML is not assumed to hydrate. A clock that updates after an identical initial snapshot need not be reported. Different Next.js/Angular versions have different hydration capabilities and diagnostics.",
    "supportingPublications": [
        "nextjs-docs-messages-react-hydration-error",
        "angular-guide-hydration",
        "vuejs-guide-scaling-up-ssr"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
