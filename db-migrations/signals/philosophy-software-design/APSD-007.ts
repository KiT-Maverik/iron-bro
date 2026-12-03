import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/philosophy-software-design/APSD-007.md; editorial slug and original chapter references are distinct from DB identity. */
const signal = {
    "slug": "philosophy-software-design-avoidable-special-case-state-proliferation",
    "name": "Avoidable Special-Case State Proliferation",
    "summary": "A redundant special-state representation forces repeated branches where normal operations could safely handle an equivalent neutral value.",
    "source": "ai",
    "category": "MNT",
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
    "problem": "A model distinguishes a special state that requires repeated checks despite having the same operational meaning as a normal neutral/empty representation. In the book's editor example, an extra `hasSelection` state creates repeated branches even though an empty range can represent no selected text and participate in ordinary copy/delete logic.",
    "consequences": "- Repeated special-case branches are easy to omit when a new operation is added.\n- Flags and corresponding values can drift out of sync, complicating transitions and tests.\n- A straightforward ordinary path becomes dispersed across multiple alternatives.",
    "detection": "1. Find several related methods branching on the same presence, empty, or special-state flag.\n2. Determine from the **actual contract** whether that state is semantically equivalent to a neutral representation; do not infer equivalence from similar names.\n3. Test whether ordinary operations already support, or can safely support, that neutral value without changing error visibility, security, persistence, user behavior or performance.\n4. Report only when unifying representations removes a meaningful set of recurring branches without concealing a real distinction.\n\nDistinct from AR-013 (defensive handling of invalid states): the state here may be valid, but unnecessarily represented as an exception to routine processing.",
    "remediation": "Choose a single canonical state representation whose invariants naturally include the neutral case. Normalize at the appropriate boundary; remove redundant flags and branches after confirming all state transitions. Add focused neutral, ordinary and error-path tests.",
    "exceptions": "Absent, null, empty, cancelled, unauthorized and failed states often have different domain semantics and must remain distinct. An identity representation is only appropriate when behavior and invariants genuinely match. Do not normalize real failures into success-shaped outcomes.",
    "supportingPublications": [
        "a-philosophy-of-software-design"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ["a-philosophy-of-software-design"];
export default signal;
