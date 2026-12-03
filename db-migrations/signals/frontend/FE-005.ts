import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Curated from signals/frontend/FE-005.md; cited article candidates require integration acceptance. */
const signal = {
    "slug": "frontend-effect-driven-architecture",
    "name": "Effect-Driven Architecture",
    "summary": "React effects perform derivations or synchronization better handled by rendering or events.",
    "source": "ai",
    "category": "ARC",
    "areas": [
        "frontend"
    ],
    "architectureStyles": [],
    "languages": [],
    "frameworks": [],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "problem": "React Effects are used to implement values derivable during render or actions caused by a specific user event when no external system requires synchronization. Examples: an Effect chain that copies state updates into other state; performing a purchase POST in an Effect triggered by a click flag; or informing a parent of child changes through an Effect instead of at the originating event.",
    "consequences": "Render–commit–Effect–setState cycles introduce extra renders and intermediate stale states. Chained Effects obscure the cause of business actions and create ordering bugs. Event-owned network mutations may unexpectedly repeat during remounts or synchronization instead of representing one specific user intent.",
    "detection": "For each Effect identify the external system being synchronized and why the work belongs to render-driven synchronization rather than an event handler. Trace derived state, cascades of Effects, mutations tied to UI flags and late child-to-parent notifications. Confirm that removing an Effect would preserve required observable behavior. FE-002 covers duplicate derived state itself; FE-RE-003 covers races in otherwise legitimate async Effects. Avoid multiple findings on one defect.\n\n**Canonical finding selection:** If the only defect is an independently maintained derived-state duplicate, prefer FE-002 and do not also report FE-005. Prefer FE-005 when an Effect lifecycle itself misplaces an event-owned mutation, duplicates an action or introduces chained synchronization. Reproduce the observable timing or ownership consequence; do not report purely because useEffect is present. The existing React technology facet already scopes this signal to React.",
    "remediation": "Derive pure values during render, handle event-owned operations in the initiating handler, and update related state coherently in one transition or reducer. Notify a parent during the event when it owns the state. Keep subscriptions, browser widgets and query-driven network synchronization in Effects with correct dependency and lifecycle handling. Distinguish a query following current selection from a mutation initiated by a click.",
    "exceptions": "Effects are appropriate when synchronizing with external APIs, subscriptions or DOM integrations, and for data fetching in response to an active query when no better data layer is available. Some integrations have intentional staged transitions. The presence of `useEffect` alone is not an issue.",
    "supportingPublications": [
        "react-learn-you-might-not-need-an-effect",
        "react-learn-separating-events-from-effects"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
