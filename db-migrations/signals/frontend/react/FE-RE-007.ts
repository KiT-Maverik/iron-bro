import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/react/FE-RE-007.md; original source has not been modified. */
const signal = {
    "slug": "frontend-react-react-rendering-performs-observable-side-effects",
    "name": "React Rendering Performs Observable Side Effects",
    "summary": "Rendering a React component mutates external state or performs a non-idempotent operation, which can execute repeatedly or be discarded.",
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
        "react"
    ],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "problem": "A React component, render-time helper, useMemo callback or state initializer triggers an externally observable action during rendering: mutating a module-level registry, writing shared mutable data, navigating, sending analytics, starting a request or changing another object's state. React may call rendering logic repeatedly, replay it in development or abandon an uncommitted render. Pure calculations and local ephemeral allocations are not side effects simply because they happen during render.",
    "consequences": "Actions can execute more than once or for UI that never commits, global state may drift, analytics or network writes duplicate, and concurrency/hydration behavior becomes nondeterministic. Such bugs can depend on scheduling and be difficult to reproduce under normal synchronous testing.",
    "detection": "Trace render-time functions and memo calculations for external writes or I/O, and test repeated/interrupted renders where possible. Confirm a non-idempotent observable operation *actually occurs during render* and is not in an event handler or a committed Effect. Use React lint diagnostics as supporting evidence but distinguish harmless local mutation from external mutation. FE-005 covers **unnecessary Effects** after commit; this signal concerns **side effects during render**, so do not conflate them.",
    "remediation": "Keep render and memo computations pure and deterministic. Move event-specific actions to the originating event handler; synchronize external systems after commitment with an appropriately controlled Effect where truly necessary; handle server-side data access using framework-supported server interfaces rather than client render-time fire-and-forget requests. Make data structures local to each render or immutable when shared. Add regression tests for repeated renders.",
    "exceptions": "Creating a local object or mutating a fresh local array for deriving JSX can be safe if no external observable state is touched. Framework-supported Server Components may await reads under their own execution contract; they are not equivalent to firing an arbitrary client-side side effect. Do not prohibit render-time pure calculations.",
    "supportingPublications": [
        "react-reference-rules-components-and-hooks-must-be-pure",
        "react-learn-keeping-components-pure"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
