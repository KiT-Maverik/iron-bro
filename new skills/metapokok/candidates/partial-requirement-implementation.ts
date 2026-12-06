import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "partial-requirement-implementation",
    name: "Partial Requirement Implementation",
    summary: "An implemented change covers only part of a current authoritative requirement while presenting the requested behavior as complete.",
    source: "ai",
    category: "CRS",
    areas: ["repository"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "A task with identifiable acceptance criteria requires particular cases, interfaces, states or operating conditions, but the change implements only a subset and no authorized scope revision explains the omission. The risk is missing required coverage, not simply a different solution strategy or a speculative unstated expectation.",
    consequences: "If an omitted requirement is still relied upon, users or downstream services can encounter missing states, unsupported edge cases or unusable workflows after the feature is declared shipped. A false completion report can also delay detection because the known gap is absent from the acceptance record.",
    detection: "Locate the current approved specification or request and enumerate its independently testable outcomes. Trace each to a user-visible behavior, API contract, configuration path or test in the actual diff; reproduce at least one omitted scenario or show a missing required branch. Check staged/phased delivery decisions, superseding clarifications and explicit exclusions before calling the omission a defect.",
    recommendations: "Preserve a traceable requirement-to-evidence map and discuss completing the missing scenarios versus explicitly narrowing delivery scope with the authorized owner. Contract-level tests or demonstrations may help make accepted behavior distinguishable from unimplemented promises.",
    exceptions: "A deliberately phased release, superseded requirement or optional idea does not constitute incomplete implementation when the agreed current scope is explicit. Without an authoritative spec or accepted user intent, absence of a guessed feature is not this problem.",
    supportingPublications: ["matt-pocock-skill-code-review"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/engineering/code-review/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
