import type { CandidateSignal } from '../candidate.types.js';

/** Pre-review, pre-dedup proposal. Not registered for database import. */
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
    remediation: "Assert via the public read or outcome path; reserve internal inspection for storage contracts or migration tests.",
    exceptions: "Database-level assertions are appropriate when persistence semantics are themselves the intended contract.",
    supportingPublications: [
        { type: 'article', title: "Matt Pocock Skills — Test-Driven Development", url: "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/engineering/tdd/SKILL.md" },
    ],
    reporter: null,
} satisfies CandidateSignal;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/engineering/tdd/tests.md","skills/engineering/tdd/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
