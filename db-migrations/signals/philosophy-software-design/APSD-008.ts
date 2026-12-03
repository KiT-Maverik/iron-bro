import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/philosophy-software-design/APSD-008.md; editorial slug and original chapter references are distinct from DB identity. */
const signal = {
    "slug": "philosophy-software-design-shared-context-object-becomes-an-ambient-dependency-hub",
    "name": "Shared Context Object Becomes an Ambient Dependency Hub",
    "summary": "A broadly accessible mutable context accumulates unrelated state and creates nonobvious coupling.",
    "source": "ai",
    "category": "ARC",
    "areas": [
        "cross-cutting"
    ],
    "architectureStyles": [
        "agnostic"
    ],
    "languages": [
        "agnostic"
    ],
    "frameworks": [
        "agnostic"
    ],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "problem": "An application or request context grows into an unstructured shared container of configuration, mutable subsystem state, counters and services. Consumers reach into unrelated fields rather than naming the narrow capabilities they actually depend on. A context originally intended to eliminate pass-through arguments becomes an ambient service locator with unclear ownership and lifetime.",
    "consequences": "- Changing one context field may affect distant, poorly discoverable consumers.\n- Shared mutations create order-dependent tests, multi-instance interference or thread-safety problems.\n- A small component may require a large context and unrelated facilities to initialize and test.",
    "detection": "1. Map the context object's fields to actual subsystem owners, readers, writers and lifecycle: process, application instance, request or task.\n2. Check for arbitrary subsystem access, mutable shared fields, nested service reach-through and consumers that cannot be constructed with minimal relevant dependencies.\n3. Establish an actual coupling or isolation risk through representative changes, concurrent execution or tests; **field count alone is not evidence**.\n4. Distinguish well-scoped immutable context data or deliberate dependency composition from a global, unbounded service locator.\n\nAPSD-006 concerns *explicit* parameters traveling through uninterested intermediaries; this signal concerns the *ambient-state problem* that can arise from replacing them with a giant shared context. CC-048 covers the narrower global provider-switching failure.",
    "remediation": "Define cohesive context capabilities and lifetimes; inject narrow typed dependencies where needed. Prefer immutable instance/request configuration and owner-controlled mutations. Protect multi-instance isolation and concurrency with tests. Do not solve the problem with multiple trivial wrappers around the same catch-all store.",
    "exceptions": "A properly bounded application context can manage resource lifetimes and shared services safely. Framework request contexts and immutable configuration carriers may be the most transparent solution, especially when avoiding hidden global variables or excessive method forwarding.",
    "supportingPublications": [
        "a-philosophy-of-software-design",
        "code-complete-2e"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ["a-philosophy-of-software-design","code-complete-2e"];
export default signal;
