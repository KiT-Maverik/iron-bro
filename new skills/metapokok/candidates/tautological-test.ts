import type { CandidateSignal } from '../candidate.types.js';

/** Pre-review, pre-dedup proposal. Not registered for database import. */
const candidate = {
    slug: "tautological-test",
    name: "Tautological Test",
    summary: "A test's expectation is constructed to agree with the code by definition.",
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
    problem: "Assertions merely restate the implementation's expression, compare a value to itself, or derive expected data from the observed output.",
    consequences: "The test gives false confidence despite being insensitive to real defects.",
    detection: "Inspect how each expected value is obtained; deliberately mutate the production operation and ask whether the assertion could still pass.",
    remediation: "Use independent worked examples, explicit literals, specifications or trusted reference behavior for the expected outcome.",
    exceptions: "Simple algebra can still express a legitimate independent property; a concise formula alone does not prove the test is tautological.",
    supportingPublications: [
        { type: 'article', title: "Matt Pocock Skills — Test-Driven Development", url: "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/engineering/tdd/SKILL.md" },
    ],
    reporter: null,
} satisfies CandidateSignal;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/engineering/tdd/SKILL.md","skills/engineering/tdd/tests.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
