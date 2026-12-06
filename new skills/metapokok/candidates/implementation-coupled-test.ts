import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "implementation-coupled-test",
    name: "Implementation-Coupled Test",
    summary: "Tests assert private implementation structure rather than the contracted behavior, so behavior-preserving refactors cause failures or important interface invariants go untested.",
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
    problem: "Tests reach private methods or internal import paths, spy on noncontractual collaborators, or depend on internal call graphs and intermediate representations rather than the public behavior they are meant to protect. These probes can bypass interface validation and lifecycle invariants, while making tests sensitive to internal reorganizations that preserve observable outcomes.",
    consequences: "If tests bind to incidental internals, harmless refactors can require repeated test changes and may discourage modular improvements. Tests that bypass the public seam can also remain green despite broken validation, authorization or composition behavior that consumers actually exercise.",
    detection: "Identify assertions about private methods, reflective access, internal module paths, spy call ordering or intermediate state. Trace the intended contract and ask whether an internal refactor with equivalent public outputs would fail these checks. Verify whether the test exercises the public entry point and its invariants or relies exclusively on an internal shortcut; do not reject checks where the interaction itself is the published contract.",
    recommendations: "Prefer observable contract-level tests at stable module boundaries for the behavior users rely on. Private probes can remain where they exercise a deliberately stable algorithmic contract or provide essential diagnostics, with integration coverage retained for the externally visible path.",
    exceptions: "A stable exported helper is its own public interface, not a private violation. Internal interaction assertions may be required when the interaction is the contract, such as auditing, billing or outbound effects. Truly isolated low-level algorithms can justify direct unit tests without implying a design problem.",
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
