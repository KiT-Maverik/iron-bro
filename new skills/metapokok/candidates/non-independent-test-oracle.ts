import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "non-independent-test-oracle",
    name: "Non-Independent Test Oracle",
    summary: "Expected outputs reuse the same logic or helpers as the system under test.",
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
    problem: "A test generates its expected result by invoking production utilities, shared algorithm steps, or a duplicate algorithm with the same possible defect.",
    consequences: "A shared defect can make both actual and expected results wrong in the same way.",
    detection: "Trace the oracle back to its sources, particularly when a helper used by the test is also used by the implementation. Check table-driven expected values and snapshots for production formatters or calculation helpers used on both sides of the assertion; a small controlled mutation can reveal a circular oracle.",
    recommendations: "Obtain expectations from independent fixtures, specifications, worked examples, property invariants or a separately validated reference implementation.",
    exceptions: "Shared fixture setup and harmless data builders are acceptable if they do not determine the behavior being asserted.",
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
