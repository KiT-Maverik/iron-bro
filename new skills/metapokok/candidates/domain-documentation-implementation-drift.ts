import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "domain-documentation-implementation-drift",
    name: "Domain Documentation Implementation Drift",
    summary: "The documented domain model disagrees with implemented behavior.",
    source: "ai",
    category: "MNT",
    areas: ["documentation","repository"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "Glossary definitions or domain relationships state constraints that the system's types, APIs or transaction logic no longer follow.",
    consequences: "Agents and maintainers design changes based on an inaccurate model, causing contract errors.",
    detection: "Trace significant glossary claims into actual code paths and test edge cases where the two disagree.",
    recommendations: "Resolve the discrepancy deliberately: update code to match valid rules or revise the model and record the decision.",
    exceptions: "A proposal or future-state domain document is not intended as an as-built model when clearly labeled.",
    supportingPublications: ["matt-pocock-skill-domain-modeling"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/engineering/domain-modeling/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
