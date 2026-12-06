import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "hidden-interface-preconditions",
    name: "Hidden Interface Preconditions",
    summary: "A public interface depends on an undocumented state, configuration or call-order prerequisite that callers cannot discover or verify from its declared contract.",
    source: "ai",
    category: "CRS",
    areas: ["repository","api"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "An API, module or service can be called in a way that appears valid under its public contract but fails because a hidden setup step, environmental condition, state transition or sequence of prior method calls was required. The temporal-order case is a specific hidden prerequisite, not a distinct mechanism: callers are expected to memorize valid order without a visible type, validation or documented state machine.",
    consequences: "If prerequisites are hidden, independent callers can encounter order-dependent failures, silently inconsistent state or complicated recovery from invalid transitions. New consumers may repeat the same integration mistakes, and benign refactors can break clients that rely on an undocumented temporal contract.",
    detection: "For a representative public operation, inspect documented preconditions, type signatures, state transitions and actual caller setup sequences. Find repeated preparatory calls or internal guards and try a reasonable public invocation that omits or reorders the supposed prerequisites. Confirm a failure or ambiguous side effect caused by the hidden dependency, and check whether the established public documentation already makes the sequence clear. Do not classify an inherently sequential but explicit validated protocol as a defect.",
    recommendations: "Consider exposing state and call-order requirements as explicit preconditions, validated transitions or an interface that combines inseparable operations. Appropriate types, errors, documentation and runtime checks may be sufficient; weigh a staged API or atomic operation against its integration complexity rather than prescribing one refactor.",
    exceptions: "Internal invariants fully contained inside the module, documented public lifecycle protocols and enforced state transitions are legitimate. A prerequisite in a linked authoritative API contract is not hidden merely because it does not fit in one function signature.",
    supportingPublications: ["matt-pocock-skill-codebase-design"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/engineering/codebase-design/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
