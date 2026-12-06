import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "non-independent-test-oracle",
    name: "Non-Independent Test Oracle",
    summary: "Test expectations are derived from the implementation, its observed output or shared behavior-defining logic, so a faulty result can confirm itself.",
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
    problem: "A test computes its expected result from the actual result, compares an output to itself, or reuses production helpers or a copy of the same algorithm as its oracle. Because both sides of the assertion can share the same defect or observation, a passing test need not establish that the behavior meets an independent contract.",
    consequences: "If the tested algorithm has a defect shared with the oracle, the test can pass while returning incorrect results. This can conceal regressions and mislead reviewers into accepting an unverified behavioral claim, especially where fixtures were generated from the same flawed output.",
    detection: "Trace each significant expected value to its source. Look for equality to the same observed value, snapshots accepted from unverified output, production calculations reused in test fixtures, shared formatters or reference code copied from the implementation. Use a controlled faulty result or mutation to check whether the assertion still passes; distinguish a truly independent invariant or independently validated reference from a circular oracle.",
    recommendations: "Independent acceptance examples, externally specified expected values, separately validated reference implementations, and invariant or metamorphic properties can provide a stronger oracle. An appropriate choice depends on the behavior's contract and the cost of maintaining trusted expected data.",
    exceptions: "Shared setup helpers, deterministic data builders and reusable fixtures are legitimate when they do not determine the outcome being asserted. Algebraic properties can be valid independent oracles even if their expressions resemble implementation logic.",
    supportingPublications: ["matt-pocock-skill-tdd", "superpowers-skill-test-driven-development"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/engineering/tdd/SKILL.md","skills/engineering/tdd/tests.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
