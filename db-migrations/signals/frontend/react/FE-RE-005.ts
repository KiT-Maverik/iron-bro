import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/react/FE-RE-005.md; original source has not been modified. */
const signal = {
    "slug": "frontend-react-react-effect-resubscribes-due-to-unstable-dependencies",
    "name": "React Effect Resubscribes Due to Unstable Dependencies",
    "summary": "An Effect repeatedly tears down or repeats external synchronization because object or function dependencies change identity on otherwise unrelated renders.",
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
        "react"
    ],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "problem": "An Effect legitimately synchronizes an external resource, but its dependency array includes objects or functions recreated on every render. React compares dependencies by identity; a newly created wrapper can trigger cleanup and setup even when its relevant primitive values are unchanged. In the worst case an Effect updates state that causes another render and a repeated synchronization loop.",
    "consequences": "Connections, listeners or subscriptions reconnect unnecessarily; timers reset; network requests repeat; UI or logs may flicker. Repeated teardown/setup can be more costly and error-prone than the render that triggered it.",
    "detection": "Identify an Effect's purpose, its actual reactive inputs, and the lifecycle work in its setup and cleanup. Instrument setup/teardown across unrelated renders with unchanged inputs in a production-like scenario; distinguish development Strict Mode's intentional extra setup/cleanup check from a persistent cycle. Follow object/function identity to confirm unnecessary execution rather than judging an inline dependency syntactically. FE-RE-001 covers *stale captured values* caused by missing dependencies; report this ID only when excess resynchronization is the demonstrated problem.",
    "remediation": "Keep the dependency list truthful. Move objects or functions used only by the Effect inside its callback, or depend on stable primitive inputs when that reflects the real synchronization contract. Where logic belongs to an event handler, relocate it there. Consider stable references only when appropriate, rather than mechanically applying memoization or suppressing the exhaustive-deps rule. Verify that a genuine dependency change still updates the external resource.",
    "exceptions": "An object or function may intentionally signal a new configuration by reference; when the external system needs to restart on every actual change, reruns are appropriate. Some dependency arrays are stable in practice. Do not flag expected development-only Strict Mode behavior or the mere presence of an object dependency.",
    "supportingPublications": [
        "react-learn-removing-effect-dependencies",
        "react-learn-synchronizing-with-effects"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
