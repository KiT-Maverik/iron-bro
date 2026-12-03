import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/vue/FE-VU-011.md; source ID is never a DB-generated identity. */
const signal = {
    "slug": "frontend-vue-untrusted-content-compiled-as-a-vue-component-template",
    "name": "Untrusted Content Compiled as a Vue Component Template",
    "summary": "User- or third-party-controlled markup is supplied as a Vue template, allowing untrusted expressions to execute with application privileges.",
    "source": "ai",
    "category": "SEC",
    "areas": [
        "frontend"
    ],
    "architectureStyles": [],
    "languages": [
        "javascript",
        "typescript"
    ],
    "frameworks": [
        "vue"
    ],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "problem": "An application treats attacker-influenced data as a Vue component template to be compiled and executed, instead of displaying it as inert text or safely scoped content. Vue templates are executable program structure, not a safe generic HTML sanitization boundary. Runtime compilation of an untrusted template can allow expressions and component behavior that expose application context and data.",
    "consequences": "Untrusted template evaluation can compromise client-side application state or data and may have more serious consequences if templates are executed during server-side rendering. The exact impact depends on trust boundaries, runtime compiler availability and isolation. Treat this as a dangerous trust-boundary issue, not just incorrect escaping.",
    "detection": "Trace the provenance of values assigned to component template options, runtime compile helpers, dynamic template loaders or tools generating executable Vue templates. Establish whether an untrusted user/tenant/external source can control the template and whether it runs in the application's security context. Distinguish safe interpolation, ordinary text rendering and audited sandboxed user-code products. This is a Vue-specific subtype of the general untrusted executable contribution signal SE-003: report one most-specific finding for the same trust violation.",
    "remediation": "Do not compile untrusted content as an application Vue template. Represent user data as text or a narrowly allowed declarative schema and render it with controlled components; sanitize actual rich HTML using a context-appropriate sanitizer and without treating it as a Vue template. If executing user-provided code is a genuine product requirement, use a separate security sandbox/origin with explicit permissions and isolation. Audit both server and client trust boundaries.",
    "exceptions": "Build-time templates maintained in a trusted repository or installed and reviewed packages are not automatically untrusted. Isolated developer playgrounds that deliberately execute user code have a different threat model and require explicit sandboxing. Presence of Vue templates alone is not evidence of a vulnerability.",
    "supportingPublications": [
        "vuejs-guide-best-practices-security"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
