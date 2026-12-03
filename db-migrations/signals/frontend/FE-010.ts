import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Curated from signals/frontend/FE-010.md; cited article candidates require integration acceptance. */
const signal = {
    "slug": "frontend-unnecessary-client-side-execution",
    "name": "Unnecessary Client-Side Execution",
    "summary": "Browser runtime performs work more appropriately done server-side or at build time.",
    "source": "ai",
    "category": "PRF",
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
    "problem": "Work that could run at build time or in a trusted server environment is unnecessarily sent to or performed in the browser. In the Next.js App Router, one manifestation is placing a broad 'use client' directive on a high-level component only to support a small interactive child, pulling otherwise server-capable imports into the client module graph. Other cases include duplicating expensive data transformations across clients when the result could be prepared server-side without sacrificing behavior. This signal concerns *unnecessary execution placement*, not the mere presence of a client boundary.",
    "consequences": "Client JavaScript bundle and initialization cost expand, and expensive work competes with input responsiveness. Inappropriate server/client boundaries can also complicate data protection, serialization and ownership. Conversely, moving work to the server without considering latency can harm interactive UX.",
    "detection": "Trace actual imports and execution boundaries, checking what is interactive, what uses browser APIs and what can be precomputed or rendered on the server. For Next.js, remember that Client Components can still be prerendered to initial HTML: the issue is their *client JavaScript boundary*, not a blanket claim that they never SSR. Profile downloaded/evaluated JavaScript and inspect the module graph; confirm that splitting the boundary would avoid meaningful client work. FE-NX-002 concerns unnecessary same-app *HTTP self-calls*, a distinct mechanism.",
    "remediation": "Move pure transformations and stable content preparation to build/server modules where security and latency permit. Keep client-only directives at the smallest practical interactive boundary and pass serializable data or Server Component children appropriately. Avoid importing server-only secrets into client modules. Use code splitting where beneficial, and measure resulting client bytes, interaction latency, hydration and server load before broadly moving logic.",
    "exceptions": "Offline-first apps, low-latency local interactions, browser-only APIs, client-owned state and rich interactivity may require client execution. A deliberately broad client boundary may be a pragmatic integration strategy. An unmeasured 'use client' directive alone is not a performance finding.",
    "supportingPublications": [
        "vercel-blog-common-mistakes-with-the-next-js-app-router-and-how-to-fix-them",
        "nextjs-docs-app-getting-started-server-and-client-components"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ["company-vercel"];
export default signal;
