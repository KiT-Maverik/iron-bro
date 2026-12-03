import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/css/FE-CSS-002.md; citation slugs are agent candidates until the integrator accepts them. */
const signal = {
    "slug": "frontend-css-measured-runtime-css-generation-dominates-ui-rendering",
    "name": "Measured Runtime CSS Generation Dominates UI Rendering",
    "summary": "A runtime styling system injects or evaluates styles on hot paths with verified server or client rendering overhead that could be avoided.",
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
        "agnostic"
    ],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "problem": "A frontend styling stack generates, hashes, serializes, allocates or injects CSS during component initialization or SSR, repeatedly performing work that can instead be extracted at build time. The pattern becomes problematic when numerous styled components and repeated render paths make runtime style management a substantial measured cost. This is not an assertion that every CSS-in-JS library is inefficient.",
    "consequences": "SSR latency, hydration or component initialization time and JS heap/CPU use can increase. Expensive runtime style injection competes with useful rendering work, and styles may carry additional bundle weight. Moving styles without respecting dynamic themes or runtime values can break behavior.",
    "detection": "Profile representative routes and high-cardinality component trees, attributing CPU/heap and SSR cost to style generation/injection rather than ordinary React rendering or CSS parsing. Examine whether styles are static or build-time extractable, and whether caching already avoids repeat work. Compare with a realistic alternative or targeted baseline. FE-PF-001 concerns forced browser *layout*; this signal concerns *style generation/execution*.",
    "remediation": "Where supported and justified by measurements, shift static rules to CSS Modules, extracted CSS or a build-time solution, keeping runtime CSS variables or other scoped dynamic styling when needed. Avoid broad rewrites when an isolated hot path or configuration adjustment fixes the cost. Measure SSR and client initialization after migration, and verify dynamic themes, specificity, critical CSS and stylesheet loading.",
    "exceptions": "Many CSS-in-JS tools extract styles at build time or optimize runtime costs effectively. Rich user-defined theming can justify dynamic generation. An unmeasured style-library preference is not a code-review defect.",
    "supportingPublications": [
        "github-engineering-architecture-optimization-improving-site-performance-by-shipping-more-css"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ["company-github"];
export default signal;
