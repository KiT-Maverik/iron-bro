import type { CandidateSignal } from '../candidate.types.js';

/** Pre-review, pre-dedup proposal. Not registered for database import. */
const candidate = {
    slug: "non-exhaustive-agent-completion-criteria",
    name: "Non-Exhaustive Agent Completion Criteria",
    summary: "A completion rule permits a partial outcome where full coverage is required.",
    source: "ai",
    category: "AIE",
    areas: ["agent-workflows","agent-skills"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "The workflow only requires 'write a change list' or 'review some cases' when correctness depends on accounting for every relevant item.",
    consequences: "Results appear complete while files, requirements or cases remain unchecked.",
    detection: "Compare the required task scope with quantifiers in completion rules and inspect whether ignored items can pass unnoticed.",
    remediation: "State the required coverage explicitly, such as every changed module accounted for, and provide a bounded inventory against which to verify.",
    exceptions: "Sampling is valid when explicitly authorized; exhaustive requirements should be limited to a well-defined scope.",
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
