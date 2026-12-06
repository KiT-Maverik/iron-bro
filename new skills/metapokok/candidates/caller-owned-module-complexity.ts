import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "caller-owned-module-complexity",
    name: "Caller-Owned Module Complexity",
    summary: "Several consumers independently reconstruct the same module-owned operation or invariant because the module exposes low-level pieces rather than a cohesive outcome.",
    source: "ai",
    category: "ARC",
    areas: ["repository"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "A module intended to own a business operation provides individual primitives but forces callers to repeat invariant checks, transaction choices, error mapping or sequencing before its result is correct. The repeated orchestration belongs to the module's stable responsibility; if each consumer's policy genuinely differs, there is no missing encapsulation.",
    consequences: "If identical invariant enforcement is spread across callers, a domain rule change may be implemented inconsistently and some paths can miss required checks. Teams must coordinate multiple edits for one operation, and isolated caller tests may overlook differences in failures or side effects.",
    detection: "Select a representative business operation and inspect several independent callers. Compare the ordered calls, conditional validation, rollback behavior and exception handling they repeat, then identify which decisions should be part of one coherent module contract. Test whether a change to the core operation requires edits across otherwise unrelated consumers. Do not classify a deliberate low-level library as defective solely because it allows composition.",
    recommendations: "A domain-level interface that owns repeated invariant checks or orchestration may provide a more stable contract while allowing caller-specific policy to remain outside. Choose the seam based on actual responsibilities and test the externally observable behavior across representative callers.",
    exceptions: "Low-level primitives designed for genuinely different workflows, intentionally composable libraries and external integration adapters may correctly delegate sequencing decisions. Similar-looking call chains are not evidence of one shared business responsibility without examining their invariants.",
    supportingPublications: ["matt-pocock-skill-codebase-design","matt-pocock-skill-improve-codebase-architecture"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/engineering/codebase-design/SKILL.md","skills/engineering/improve-codebase-architecture/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
