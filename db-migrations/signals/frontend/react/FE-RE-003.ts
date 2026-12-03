import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/react/FE-RE-003.md; original source has not been modified. */
const signal = {
    "slug": "frontend-react-react-async-effect-allows-stale-result-to-win",
    "name": "React Async Effect Allows Stale Result To Win",
    "summary": "An outdated asynchronous Effect writes results after its inputs have changed, replacing newer state with an obsolete response.",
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
    "problem": "An Effect fetches or derives external data for a prop such as `userId` or a search query. When the input changes, the earlier request may complete later and still update component state. Even if the component remains mounted, the response may no longer belong to the current input.",
    "consequences": "A slower response overwrites newer data; a details panel shows the previous item; loading or error indicators refer to the wrong request. Intermittent network timing makes the bug difficult to reproduce and easy to overlook in single-request tests.",
    "detection": "Find asynchronous operations launched from Effects and trace both the requested identity and the state written on completion. Simulate rapid input changes and out-of-order resolution. Check whether old completions are aborted, ignored or verified against current identity before mutating state. A request without cancellation is not automatically defective if stale completions cannot affect observable state.",
    "remediation": "Use an `AbortController` when the API supports cancellation and/or an Effect-local ignore flag set during cleanup before committing a result. Ensure loading and error updates are also scoped to the current request. If the application uses a data-fetching cache/router with request identity and race handling, prefer its established mechanism. Test slow-first/fast-second response ordering.",
    "exceptions": "Fire-and-forget telemetry or intentionally parallel independent requests may legitimately complete after input changes. Cancellation may be impossible, but ignoring stale results is often sufficient. Do not conflate this race condition with resource-leak detection in FE-RE-002.",
    "supportingPublications": [
        "react-learn-synchronizing-with-effects",
        "react-learn-you-might-not-need-an-effect"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
