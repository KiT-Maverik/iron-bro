import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/ssr/FE-SSR-002.md; original source remains immutable. */
const signal = {
    "slug": "frontend-ssr-buffered-server-rendering-delays-critical-resource-discovery",
    "name": "Buffered Server Rendering Delays Critical Resource Discovery",
    "summary": "SSR waits for slow data or complete HTML before flushing usable markup and resource hints, delaying the browser's critical rendering work.",
    "source": "ai",
    "category": "PRF",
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
        "agnostic"
    ],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "problem": "A server-rendered response buffers the entire HTML document until slow backend work finishes, despite having a safe early shell or head that already identifies important CSS, scripts, fonts or initial UI. The browser cannot parse or start fetching those resources until the server finally releases the response. A streaming implementation that flushes headers too early can also lose the ability to select a later HTTP status, so this optimization has real protocol and error-handling trade-offs.",
    "consequences": "The critical rendering path waits behind otherwise independent backend latency. First Contentful Paint and resource start times can be delayed even when total server computation is unchanged. High response variance magnifies the user-visible cost.",
    "detection": "Trace server response start, first-byte arrival, first useful HTML flush, CSS/JS discovery and backend query completion using server instrumentation and browser waterfalls. Confirm the server *has* safe markup/resource hints to release sooner and that buffering—not a large CSS file, slow network or slow resource download—is the measured delay. Compare with FE-PF-002, which concerns late LCP resource discovery on the client: report the dominant verified root cause once.",
    "remediation": "Where framework and hosting support it, flush the stable document shell and resource links early; stream data-dependent content later using the framework's SSR/streaming model and suitable suspense/fallback boundaries. Preserve correct response status, security headers, cache behavior, bot/SEO expectations, hydration consistency and backpressure handling. Benchmark FCP/LCP and server/resource timing before and after.",
    "exceptions": "Static HTML, already-fast SSR, deliberately atomic document responses and infrastructure that cannot safely stream may not benefit. Early flushing can complicate redirects and error statuses, so not every buffered response is a defect.",
    "supportingPublications": [
        "airbnb-web-improving-performance-with-http-streaming"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ["company-airbnb"];
export default signal;
