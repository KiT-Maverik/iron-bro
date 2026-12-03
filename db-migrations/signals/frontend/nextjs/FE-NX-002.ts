import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/nextjs/FE-NX-002.md; citation slugs are agent candidates until the integrator accepts them. */
const signal = {
    "slug": "frontend-nextjs-server-component-calls-its-own-route-handler-through-http",
    "name": "Server Component Calls Its Own Route Handler Through HTTP",
    "summary": "A Next.js Server Component makes an avoidable HTTP request to its application's own Route Handler instead of calling trusted server-side logic directly.",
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
        "nextjs"
    ],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "problem": "A Server Component running in the trusted server environment fetches an internal same-app /api endpoint merely to access logic, data or a database already available to that server code. This introduces an HTTP/serialization round trip and a redundant boundary, and sometimes requires environment-dependent absolute base URLs. A public Route Handler may still be needed for genuine external consumers; the defect is making an unnecessary self-request when a shared internal function would suffice.",
    "consequences": "Server rendering pays avoidable network and JSON encoding costs, extra failure modes and configuration burden. Local builds and deployment modes can behave differently if the internal endpoint is not reachable during prerendering. The pattern can accidentally encourage duplicating auth and data-fetching logic between components and handlers.",
    "detection": "Trace the destination and callers of server-side fetches. Confirm the request targets the same application, the route exists solely or additionally to expose a trusted server operation, and a direct call can retain the same authentication/tenant context and cache semantics. Measure latency if claiming a performance regression. Distinguish external APIs, microservices, independently deployed backends and intentionally exercised public HTTP contracts from internal self-calls. FE-NX-001 concerns *sequential independent fetches*; this signal concerns a *redundant HTTP hop*.",
    "remediation": "Extract the reusable data-access or business function into a server-only module, call it directly from the Server Component, and reuse it inside the Route Handler if real HTTP clients still need that endpoint. Preserve authorization checks at both the underlying trust boundary and the handler; never bypass intended auditing or rate limiting solely for speed. Test prerendering, deployment environments and cache/observability behavior.",
    "exceptions": "A separate service reached by HTTP, a deliberately decoupled backend, gateway-enforced policy or a necessary contract/integration test may justify the request. The publication predates Next.js 15 caching-default changes; do not copy its historical claims about GET Route Handler caching into current reviews.",
    "supportingPublications": [
        "vercel-blog-common-mistakes-with-the-next-js-app-router-and-how-to-fix-them",
        "nextjs-docs-app-getting-started-fetching-data"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ["company-vercel"];
export default signal;
