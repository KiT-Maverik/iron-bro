import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/react/FE-RE-002.md; original source has not been modified. */
const signal = {
    "slug": "frontend-react-react-effect-with-missing-resource-cleanup",
    "name": "React Effect With Missing Resource Cleanup",
    "summary": "An Effect creates a persistent resource but does not reliably release it when the Effect re-synchronizes or its component unmounts.",
    "source": "ai",
    "category": "RLB",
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
    "problem": "A React Effect starts a subscription, socket, event listener, interval, observer or third-party widget without a matching teardown for its relevant lifecycle. Effects are not guaranteed to run only once: dependency changes trigger cleanup and setup, and development checks may expose unbalanced lifecycles.",
    "consequences": "Multiple live listeners or intervals trigger duplicate actions; disconnected UI can keep receiving events; sockets or observers consume resources after their owners disappear. In development the symptom may surface as duplicate behavior, but the underlying question is whether setup and cleanup are symmetrical.",
    "detection": "Identify the resource created by the Effect, its owner and its lifetime. Change dependencies, mount/unmount the component and check whether earlier resource instances remain active or handlers execute twice. Inspect the returned cleanup function, library disposal contract and whether an existing framework abstraction already owns the resource. Do not report merely because `useEffect` lacks a return: not all Effects acquire persistent resources.",
    "remediation": "Return a cleanup that closes, disconnects, clears or unregisters each acquired resource, using the exact instance created by that run. Keep setup and teardown together; move interaction-driven work to handlers and avoid an Effect if synchronization with an external system is unnecessary. Verify behavior across dependency changes as well as unmount, including development Strict Mode checks.",
    "exceptions": "A one-shot operation that does not retain resources or register callbacks might need no teardown. Shared application-level connections with explicit independent ownership should be managed by their owner rather than closed by every consuming component. For stale network results, also consider FE-RE-003.",
    "supportingPublications": [
        "react-learn-synchronizing-with-effects",
        "react-learn-lifecycle-of-reactive-effects"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
