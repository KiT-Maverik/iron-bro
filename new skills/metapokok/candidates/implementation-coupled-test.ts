import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "implementation-coupled-test",
    name: "Implementation-Coupled Test",
    summary: "Tests assert private implementation structure or verify results only through internal side channels rather than the consumer contract, so refactors break tests or public behavior remains untested.",
    source: "ai",
    category: "TST",
    areas: ["tests"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "Tests can invoke private methods, spy on internal call graphs or query private database tables after a public operation while never checking the externally promised read/result interface. Such checks bind verification to incidental implementation details, sometimes bypass interface validation or miss defects in the final consumer-visible path.",
    consequences: "The suite may remain green even when the public read path, authorization or presentation of a result is broken, and harmless internal reorganizations can require broad test rewrites. Teams may retain risky implementation coupling despite high apparent test coverage.",
    detection: "Inspect the actual test oracle: private-method calls, deep imports, internal spies, direct storage queries, event bus probes or intermediate-state assertions. Compare them with the public contract and available consumer-facing read paths. Ask whether a behavior-preserving internal refactor would fail the assertion or whether the public contract could break while the side-channel assertion still passed. Exclude cases where storage, audit events or internal integration points are themselves the intended contract.",
    recommendations: "Prefer contract-level observable outcomes at stable module boundaries, with an appropriate integration check for the real consumer path. Retain direct internal probes when they verify a deliberately exposed storage or audit contract, and balance diagnostic value against brittle coupling.",
    exceptions: "A database-level assertion is appropriate when persistence or migration behavior itself is under test; similarly, a stable exported helper or a contracted outbound event can justify direct verification. A direct internal check is not automatically invalid if full public behavior has suitable independent coverage.",
    supportingPublications: ["matt-pocock-skill-tdd"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/engineering/tdd/SKILL.md","skills/engineering/tdd/tests.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
