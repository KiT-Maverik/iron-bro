import type { CandidateSignal } from '../candidate.types.js';

/** Pre-review, pre-dedup proposal. Not registered for database import. */
const candidate = {
    slug: "negative-only-agent-steering",
    name: "Negative-Only Agent Steering",
    summary: "Agent instructions repeatedly ban behavior without specifying the desired alternative.",
    source: "ai",
    category: "AIE",
    areas: ["prompts","agent-context"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "A rule emphasizes forbidden actions but never tells the agent which acceptable action to perform at the decision point.",
    consequences: "Agents may ignore the constraint, over-focus on the banned action or stall without a path forward.",
    detection: "Inspect prohibitions for an absent positive target; test whether the model understands an actionable substitute.",
    remediation: "Describe the preferred action directly and pair unavoidable safety prohibitions with a concrete safe alternative.",
    exceptions: "Some hard prohibitions are necessary and effective; the issue is missing actionable steering, not the mere presence of 'do not'.",
    supportingPublications: [
        { type: 'article', title: "Matt Pocock Skills — Writing for Agents", url: "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/productivity/writing-for-agents/SKILL.md" },
    ],
    reporter: null,
} satisfies CandidateSignal;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/productivity/writing-for-agents/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
