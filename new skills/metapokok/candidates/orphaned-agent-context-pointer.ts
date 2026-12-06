import type { CandidateSignal } from '../candidate.types.js';

/** Pre-review, pre-dedup proposal. Not registered for database import. */
const candidate = {
    slug: "orphaned-agent-context-pointer",
    name: "Orphaned Agent Context Pointer",
    summary: "An instruction references a missing, unreachable or unsignaled document.",
    source: "ai",
    category: "AIE",
    areas: ["documentation","agent-context"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "An agent-facing pointer targets material that has moved, been deleted, or has no clear trigger that causes its use.",
    consequences: "Agents lose necessary context and may silently fall back to guesses.",
    detection: "Follow the linked path from each entry point and verify target existence, reachability and suitable trigger wording.",
    remediation: "Update or remove orphaned links, and ensure conditional targets are reachable from the workflow entry point.",
    exceptions: "References to external resources can be temporary or intentionally optional; only report if the missing target affects intended behavior.",
    supportingPublications: [
        { type: 'article', title: "Matt Pocock Skills — Writing for Agents", url: "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/productivity/writing-for-agents/SKILL.md" },
        { type: 'article', title: "Matt Pocock Skills — Chief of Staff", url: "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/in-progress/chief-of-staff/SKILL.md" },
    ],
    reporter: null,
} satisfies CandidateSignal;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/productivity/writing-for-agents/SKILL.md","skills/in-progress/chief-of-staff/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
