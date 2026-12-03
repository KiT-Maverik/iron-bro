import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Curated from signals/frontend/FE-002.md; cited article candidates require integration acceptance. */
const signal = {
    "slug": "frontend-derived-state-duplication",
    "name": "Derived State Duplication",
    "summary": "Values derivable from existing state are stored separately and require synchronization.",
    "source": "ai",
    "category": "CRS",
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
    "problem": "A UI stores a value that can be fully derived from existing authoritative state and then updates it independently. Examples include storing both a list and an independently mutated filtered copy, mirroring props into local state without a distinct editing contract, or storing an entire selected record alongside the collection when only its ID is needed. Every extra copy creates a synchronization obligation.",
    "consequences": "Two copies may diverge when updated along different event paths, producing stale selections, incorrect labels or transient wrong rendering. Effects/watchers added to keep copies synchronized introduce extra render cycles and timing dependencies. A duplicated selected object can retain a record that has since been removed or replaced.",
    "detection": "Trace ownership and write paths of both values. Determine whether one is derivable from current props/state and a small amount of user intent, and whether the second copy ever legitimately diverges. Exercise add, update, delete and reorder flows. Distinguish an editable draft, which may intentionally differ, from an unnecessary mirror. React FE-005 covers synchronization through Effects; when the copied state is the only underlying defect, report one finding, not both.",
    "remediation": "Keep one authoritative model and calculate the view value during render, through a framework-native computed signal/property, or via a pure selector. For selection store a stable ID and look up the current record. For a draft model explicit initialization, editing, commit and cancel semantics. Cache an expensive calculation only with correct invalidation, instead of maintaining independently writable derived state.",
    "exceptions": "Editable drafts, optimistic updates, offline snapshots or deliberate cached materializations can justifiably diverge. A derived computation with measured cost may warrant memoization. Do not remove independent state until its ownership is understood.",
    "supportingPublications": [
        "react-learn-choosing-the-state-structure",
        "react-learn-you-might-not-need-an-effect",
        "angular-guide-signals-effect",
        "vuejs-guide-essentials-computed"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
