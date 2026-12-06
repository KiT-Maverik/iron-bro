import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "test-verification-side-channel",
    name: "Test Verification Through Side Channel",
    summary: "Tests verify results through an unrelated internal route instead of the public interface.",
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
    problem: "A test calls a public operation but inspects private stores, database rows or internal events directly, although the externally promised observable result has its own interface.",
    consequences: "The test may pass while consumers cannot observe the promised behavior, and valid storage changes break it.",
    detection: "Compare the test's verification mechanism to the actual consumer contract; identify direct database queries or state pokes used where public reads exist.",
    recommendations: "Assert via the public read or outcome path; reserve internal inspection for storage contracts or migration tests.",
    exceptions: "Database-level assertions are appropriate when persistence semantics are themselves the intended contract.",
    supportingPublications: ["matt-pocock-skill-tdd"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/engineering/tdd/tests.md","skills/engineering/tdd/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
