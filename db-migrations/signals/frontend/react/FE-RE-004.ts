import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/react/FE-RE-004.md; original source has not been modified. */
const signal = {
    "slug": "frontend-react-react-unstable-identity-for-reorderable-list-items",
    "name": "React Unstable Identity For Reorderable List Items",
    "summary": "List elements use keys that change across renders or do not identify logical items, causing React to associate local state with the wrong row.",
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
    "problem": "A reorderable or editable list uses array indexes, newly generated random keys or other unstable values as React element keys. Keys should identify the *logical record* across updates; a new key on every render forces remounts, while indexes track positions rather than items.",
    "consequences": "When inserting, sorting or deleting items, an uncontrolled input, focus or local component state can move to the wrong row. Random keys also discard element state and may cause avoidable remount work.",
    "detection": "Inspect key expressions on mapped siblings and the ways the list can change. Reorder, prepend and remove items while tracking local row state or DOM focus. Confirm that the key does not remain associated with the same logical record, or changes even when the record does not. A missing key warning is a static issue; report this contextual finding only with a realistic identity/lifecycle risk.",
    "remediation": "Use a stable, unique identifier from the underlying record, preferably assigned when the data is created rather than during rendering. Ensure identifiers are unique among siblings and persistent across reorders. For lists without IDs, determine whether the domain supplies a durable composite identity. Add a test that reorders entries while preserving the intended input state and focus.",
    "exceptions": "Index keys can be acceptable for truly static lists that never reorder, insert or delete items and have no identity-sensitive row state. Deliberately changing a key to reset component state can also be correct when its reset behavior is intentional.",
    "supportingPublications": [
        "react-learn-rendering-lists"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
