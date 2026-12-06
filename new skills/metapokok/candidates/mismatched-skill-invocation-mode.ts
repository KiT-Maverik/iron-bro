import type { CandidateSignal } from '../candidate.types.js';

/** Pre-review, pre-dedup proposal. Not registered for database import. */
const candidate = {
    slug: "mismatched-skill-invocation-mode",
    name: "Mismatched Skill Invocation Mode",
    summary: "Skill invocation configuration contradicts how the workflow is expected to be reached.",
    source: "ai",
    category: "AIE",
    areas: ["agent-skills","agent-context"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "A skill needed automatically has model invocation disabled, or a purely manual command carries an always-loaded discovery description without purpose.",
    consequences: "Required capabilities remain unreachable by agents or unnecessary descriptions consume permanent context.",
    detection: "Inspect invocation flags, descriptions and actual callers; identify paths that depend on autonomous skill discovery.",
    remediation: "Choose an explicit manual or model-invoked policy for each skill and supply the trigger description only when model discovery is intended.",
    exceptions: "Manual invocation and autonomous reach are deliberate product choices, not universally good or bad.",
    supportingPublications: [
        { type: 'article', title: "Matt Pocock Skills — Writing for Agents", url: "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/productivity/writing-for-agents/SKILL.md" },
    ],
    reporter: null,
} satisfies CandidateSignal;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/productivity/writing-for-agents/SKILL-MECHANICS.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
