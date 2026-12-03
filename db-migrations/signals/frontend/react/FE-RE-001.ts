import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/react/FE-RE-001.md; original source has not been modified. */
const signal = {
    "slug": "frontend-react-react-stale-closure-across-reactive-updates",
    "name": "React Stale Closure Across Reactive Updates",
    "summary": "A React callback or Effect continues reading values captured from an outdated render, causing behavior to diverge from current props or state.",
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
    "problem": "Functions defined during rendering capture the props and state of that render. An Effect, timer, listener or memoized callback can retain an earlier function because dependencies were omitted, a lint warning was suppressed, or the callback was installed once without a way to observe relevant changes. The defect is stale *behavior*, not merely a long dependency list.",
    "consequences": "The UI displays an updated value while a callback still uses a previous selection, count or permission. Timers repeat outdated actions; external subscriptions respond using stale configuration. Bugs often appear only after a sequence of user interactions.",
    "detection": "Trace a value that changes after initial render into the callback and reproduce the sequence before and after the change. Inspect `useEffect`, `useCallback`, `useMemo`, timer handlers, subscriptions and any `react-hooks/exhaustive-deps` suppression. Establish that the callback should use the latest value but does not. An empty dependency array or a closure alone is insufficient evidence; distinguish intentional snapshot semantics and nonreactive constants.",
    "remediation": "Make the callback's reactive inputs explicit and satisfy the hooks dependency rule rather than suppressing it. If updates to a counter depend only on its previous value, use a functional state updater. If a particular action belongs to a user interaction, move it to the event handler. If an Effect needs nonreactive access to the latest values, consider an Effect Event where supported. When dependencies would cause needless resubscriptions, restructure the Effect rather than falsifying dependencies.",
    "exceptions": "Capturing the value at the time a user starts an operation may be deliberate (for example, a submitted form snapshot). Stable constants and carefully documented one-time behavior need not react to changes. Do not issue this finding when the observed behavior remains correct.",
    "supportingPublications": [
        "react-learn-removing-effect-dependencies",
        "react-learn-separating-events-from-effects",
        "tkdodo-blog-hooks-dependencies-and-stale-closures"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
